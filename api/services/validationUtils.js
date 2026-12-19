exports.validateEmail = email => {
    if (email === "") {
        return true
    }
    const re = /\S+@\S+\.\S+/;
    return re.test(email)
}

exports.validatePhone = phone => {
    // return false if the number is not a string  and if does not begin by + or contains spaces or characters that are not ciffers
    return typeof phone === 'string' && phone.startsWith('+') && !phone.includes(' ') && !isNaN(phone.slice(1))
}

exports.isPasswordStrong = password => {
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