const jwt = require('jsonwebtoken')
const Account = require('../models/Account')


exports.getUserFromToken = async (token) => {
    try {
        if(!token) throw({code:401, message: "authentication failed"})
    
        const decodedToken = jwt.verify(token, process.env.TOKEN_SECRET)
        if(!decodedToken) throw({code:401, message: "authentication failed"})
        
        const user = decodedToken.user

        return user
    }
    catch (error) {
        throw({code:401, message: "authentication failed"})
    }

}

exports.isUserMactchingAccount = async (user, accountId, role) => {   

    try {
        if(!accountId) throw({code:400, message: "accountid is required"})

        // get account from headers
        const account = await Account.findOne({_id: accountId})
        if(!account) throw({code:400, message: "account not found"})
    
        // check role un account.users
        const accountUsers = account.users
        .map(userAccount => {
            return {
                user: userAccount.user._id.toString(),
                roles: userAccount.roles
            }
        })
        .filter(userAccount => userAccount.user === user.id)
    
        if(accountUsers.length == 0)  throw({code:403, message: "this user is not allowed (mismatch)"})
    
        // check if user is allowed to access this ressource
        if(!accountUsers[0].roles.includes(role) && !user.roles.includes("kapmaster") )  throw({code:403, message: {message:"this user is not allowed (role)", user:user}})
    }
    catch (error) {
        throw({code:error.code , message: error.message || "this user is not allowed (other)"})
    }

}

exports.isPasswordStrong = (password) => {

    //if(process.env.NODE_ENV === "dev") return true
    
    // check password strength :
    // 8 characters minimum
    // 1 lowercase minimum
    // 1 uppercase minimum
    // 1 number minimum
    // 1 special character minimum
    const lengthTest = password.length >= 8
    const lowerCaseTest = /[a-z]/.test(password)
    const upperCaseTest = /[A-Z]/.test(password)
    const cifferTest = /\d/.test(password)
    const specialCharTest = /[^A-Za-z0-9]/.test(password);

    return lengthTest && lowerCaseTest && upperCaseTest && cifferTest && specialCharTest

}