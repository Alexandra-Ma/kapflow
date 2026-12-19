const fs = require('fs');
const path = require('path');

async function updateBruno () {
    const modelsFolder = path.join(__dirname, '..', 'model');

    const modelFiles = await fs.readdirSync(modelsFolder);

    const models = modelFiles.map(file => file.split('.')[0]);

    const brunoFolder = path.join(__dirname, '..', 'Bruno');

    const brunoEntries = await fs.readdirSync(brunoFolder);

    const newEntries = models.filter(model => !brunoEntries.includes(model));

    const entriesToUpdate = brunoEntries.filter(entry => models.includes(entry));

    const crudBruFilesNames = [ 'delete.bru', 'get.bru', 'getById.bru', 'post.bru', 'update.bru' ];

    newEntries.forEach(entry => {

        // create the folder
        fs.mkdirSync(path.join(brunoFolder, entry));
        
        // creates the get.bru file
        fs.writeFileSync(path.join(brunoFolder, entry, 'get.bru'), bruFileContent(entry, 'get', 1));

         // creates the getById.bru file
        fs.writeFileSync(path.join(brunoFolder, entry, 'getById.bru'), bruFileContent(entry, 'getById', 2));

        // creates the post.bru file
        fs.writeFileSync(path.join(brunoFolder, entry, 'post.bru'), bruFileContent(entry, 'post', 3) );
        
         // creates the update.bru file
         fs.writeFileSync(path.join(brunoFolder, entry, 'update.bru'), bruFileContent(entry, 'update', 4));   
         
         // creates the delete.bru file
         fs.writeFileSync(path.join(brunoFolder, entry, 'delete.bru'), bruFileContent(entry, 'delete', 5)) 

    })

    entriesToUpdate.forEach(entry => {
        
        const files = fs.readdirSync(path.join(brunoFolder, entry));
        const filesToCreate = crudBruFilesNames.filter(file => !files.includes(file));

        filesToCreate.forEach(file => {
            const fileName = file.split('.')[0];
            fs.writeFileSync(path.join(brunoFolder, entry, file), bruFileContent(entry, fileName, 5))
        })
    })
    
    

}

const bruFileContent = (modelName, bruFileName, seq) => {

    let method = 'get';

    switch (bruFileName) {
        case 'getById':
            method = 'get';
            break;
        case 'post':
            method = 'post';
            break;
        case 'update':
            method = 'put';
            break;
        case 'delete':
            method = 'delete';
            break;
        default:
            method = 'get';
    }

    return `meta {
    name: ${bruFileName}
    type: http
    seq: ${seq}
}

${method} {
    url: {{baseUrl}}/${modelName.toLowerCase()}/
    body: none
    auth: none
}`
}

updateBruno()


 