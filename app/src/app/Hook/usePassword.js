const { useState, useEffect } = require("react")

const usePassword = () => {

    const [password, setPassword] = useState('')
    const [passwordErrors, setPasswordErrors] = useState([])
    const [isValidPassWord, setIsValidPassword] = useState(false)
    const [regex, setRegex] = useState({
        cifferNumber: false,
        upperCase: false,
        lowerCase: false,
        specialChar: false,
        length: false
    })

    useEffect(() => {
        checkValidity(password)
    }, [password])
    
    const checkValidity = (password) => {

        const newErrors = []

        const cifferTest  = /\d/.test(password)
        const upperCaseTest = /[A-Z]/.test(password)
        const lowerCaseTest = /[a-z]/.test(password)
        const specialCharTest = /[^A-Za-z0-9]/.test(password)
        const lengthTest = password.length >= 8

        if(!cifferTest)      newErrors.push('Le mot de passe doit contenir au moins un chiffre')
        if(!upperCaseTest)   newErrors.push('Le mot de passe doit contenir au moins une majuscule')
        if(!lowerCaseTest)   newErrors.push('Le mot de passe doit contenir au moins une minuscule')
        if(!specialCharTest) newErrors.push('Le mot de passe doit contenir au moins un caractère spécial')
        if(!lengthTest)      newErrors.push('Le mot de passe doit contenir au moins 8 caractères')

        setRegex({
            cifferNumber: cifferTest,
            upperCase: upperCaseTest,
            lowerCase: lowerCaseTest,
            specialChar: specialCharTest,
            length: lengthTest
        })

        setPasswordErrors(newErrors)

        setIsValidPassword(newErrors.length === 0)
    }


    return {isValidPassWord, regex, passwordErrors, setPassword}
}

export  default usePassword