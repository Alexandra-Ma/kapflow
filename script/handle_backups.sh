#!/bin/bash

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

mkdir -p "$SCRIPT_DIR/../backups"
if [ $? -ne 0 ]; then
    echo "Erreur : impossible de créer le répertoire de sauvegarde backups."
    exit 1
fi

regul() {

    # check number of args
    if [ "$#" -ne 2 ]; then
        echo "Erreur : Nombre incorrect d'arguments. La fonction necessite deux arguments : foldername et maxBackups."
        exit 1
    fi

    # define variables (from args + backup dir)
    local foldername=$1
    local maxBackups=$2
    local BACKUP_DIR="$SCRIPT_DIR/../backups/$foldername"

    # check if args are not empty
    if [ -z "$foldername" ] || [ -z "$maxBackups" ]; then
        echo "Erreur : Les arguments ne peuvent pas être vides."
        exit 1
    fi

    # create the backup folder if not exists
    if ! mkdir -p "$BACKUP_DIR"; then
        echo "Erreur : impossible de créer le répertoire de sauvegarde $foldername."
        exit 1
    fi

    # count number of backups files
    count=$(ls -1 "$BACKUP_DIR" | wc -l)

    if [[ $count -gt $maxBackups ]]; then
        
        numToRemove=$((count - $maxBackups))
        
        #get and remove older folders to keep only 5 backups
        for i in $(seq 1 $numToRemove); do
            
            # get the oldest folder and the compressed file
            oldest=$(ls -t "$BACKUP_DIR" | grep -v .gz | tail -1)
            oldestTar="$BACKUP_DIR/$oldest.tar.gz"

            #remove them
            rm -rf "$BACKUP_DIR/$oldest"
            rm -rf "$oldestTar"
        done
    fi
}

regul "kapflow" 50


