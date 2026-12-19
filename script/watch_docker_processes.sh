#!/bin/bash

# API : restarts the container if the node server.js is not running 

if [ "$(docker inspect -f '{{.State.Running}}' kapflow-api-1)" = "true" ]; then

    processes=$(docker top kapflow-api-1)

    # check if the node server.js is running
    if [[ ! $processes == *"node server.js"* ]]; then
        docker restart kapflow-api-1
    fi
fi


