const fs = require('fs');

exports.removeFile = async url => {

    try {

        if(url) {

            // return for invalid url
            try {
                new URL(url);
            } 
            catch (error) {
                return;
            }

            // get path
            const filePath = new URL(url).pathname; 
            console.error(filePath)

            // return if the file doesn't exist
            const fileExists = await fs.existsSync(`public${filePath}`);
            if(!fileExists) return true
            
            else {
                await fs.unlink(`public${filePath}`, (err) => {
                    if (err){ 
                        console.error(err)
                        throw({ message: 'Internal Server Error while deleting old file', code: 500});
                    }
                });
            }
    
        }
    }
    catch(error) {
        throw({ message: 'catch: Internal Server Error while deleting old file', code: 500});
    }
    
}
