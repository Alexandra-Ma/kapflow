#!/bin/bash

# Get .env variables
source .env

# get the local variable
timestamp="$1"

# if local is set -> restore the last backup on the machine, else restore the last backup on the server container
if [ "$timestamp" ]; then

    # get the folder name with this timestamp
    backup="dump-${timestamp}"

    # get the absolute path of the backup folder
    absolute_path="$(realpath "backup/$backup")"

    if [ "$absolute_path" ]; then
        # create dump folder if not exists in docker container
        docker exec kapflow-database-1 sh -c 'mkdir -p /dump'

        # erase dump folder content in mongo container
        docker exec kapflow-database-1 sh -c 'rm -rf /dump/*'
        
        # replace dump folder in container with the last backup
        docker cp "${absolute_path}/dump/" kapflow-database-1:/
        
    else
        echo "Le dossier $backup n'existe pas."
        exit
    fi
    
fi

# drop the database
docker exec -i kapflow-database-1 mongosh -u ${MONGO_USER} -p ${MONGO_PASS} <<EOF
use test
db.dropDatabase()
exit
EOF

# restaore the backup
docker exec kapflow-database-1 mongorestore --uri="mongodb://${MONGO_USER}:${MONGO_PASS}@localhost/" /dump/


