#!/bin/bash

PATH=/usr/bin

# get the absolute path of the parent of script folder
script_path=$(readlink -f "$0")
SCRIPT_DIR=$(dirname "$script_path")
PROJECT_DIR=$(dirname "$SCRIPT_DIR")


# get .env variables from parent directory
source "$PROJECT_DIR/.env"

# creates variables
newDate=$(date +"%s")
LOG_DIR="$PROJECT_DIR/logs"
LOG_FILE="$LOG_DIR/backup.log"
BACKUP_DIR="$PROJECT_DIR/backup"
LOCAL_FILE="$BACKUP_DIR/dump-${newDate}.tar.gz"
REMOTE_DIR="/home/${BACKUP_USER}/backups" 

# create the folders/files if not exist
mkdir -p "$LOG_DIR"
mkdir -p "$BACKUP_DIR"
touch "$LOG_FILE"

# define log function
log() {
    echo "$(date +"%Y-%m-%d %H:%M:%S") - $1" >> "$LOG_FILE"
}

# dump the database
docker exec kapflow-database-1 mongodump --uri="mongodb://${MONGO_USER}:${MONGO_PASS}@localhost/"
if [ $? -ne 0 ]; then
    log "Erreur lors de l'exécution de la commande mongodump."
    exit 1
fi

# create a new folder with the current date
mkdir -p "$BACKUP_DIR/dump-${newDate}"

# copy the dump folder from the container to the backup folder
docker cp kapflow-database-1:/dump "$BACKUP_DIR/dump-${newDate}"
if [ $? -ne 0 ]; then
    log "Erreur lors de la copie du répertoire depuis le conteneur Docker."
    exit 1
fi

# compress the backup folder
tar -zcvf "$BACKUP_DIR/dump-${newDate}.tar.gz" "$BACKUP_DIR/dump-${newDate}"
if [ $? -ne 0 ]; then
    log "Erreur lors de la création de l'archive compressée."
    exit 1
fi

KAPFLOW_DIR="$REMOTE_DIR/kapflow/"

# create the remote backup folder if not exists and create the kapflow folder
ssh -i ~/.ssh/id_ed25519 $BACKUP_USER@$BACKUP_HOST "mkdir -p $REMOTE_DIR && mkdir -p $KAPFLOW_DIR"

# scp copy
scp $LOCAL_FILE $BACKUP_USER@$BACKUP_HOST:$KAPFLOW_DIR
if [ $? -ne 0 ]; then
    log "Erreur lors de la copie du fichier vers le serveur distant."
else
    log "Backup effectuée avec succès."
fi

# count number of folders in the backup folder that are not .gz and remove 1 to the count (line total)
count=$(ls -l backup | grep -v .gz | wc -l)
count=$((count-1))

# limit the number of local backups
maxBackups=10

if((count > $maxBackups)); then
    
    numToRemove=$((count-$maxBackups))
    
    #get and remove older folders to keep only 5 backups
    for i in $(seq 1 $numToRemove); do
        
        # get the oldest folder and the compressed file
        oldest=$(ls -t backup | grep -v .gz | tail -1)
        oldestTar="$oldest.tar.gz"

        #remove them
        rm -rf "backup/$oldest"
        rm -rf "backup/$oldestTar"
    done
fi
exit

