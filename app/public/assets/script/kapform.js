
// input jackocnr/intl-tel-input documentation : https://github.com/jackocnr/intl-tel-input?tab=readme-ov-file#getting-started-using-a-cdn

// input tel library imports
const inputTelLibStyle = document.createElement('link');
inputTelLibStyle.rel = 'stylesheet';
inputTelLibStyle.href = 'https://cdn.jsdelivr.net/npm/intl-tel-input@19.2.16/build/css/intlTelInput.css';
document.head.appendChild(inputTelLibStyle);

const script = document.createElement('script');
script.src = 'https://cdn.jsdelivr.net/npm/intl-tel-input@19.2.16/build/js/intlTelInput.min.js';

// get script infos (accountId, kapId)
const scriptTag = document.currentScript;
const dataKap = scriptTag.dataset.kapid || "";

script.onload = () => {
    init()
};

document.head.appendChild(script);

const accountId = scriptTag.dataset.account || [];
const kapid = dataKap.split('-').length > 1 ? dataKap.split('-')[1] : null;

const appUrl = scriptTag.src.split('/assets')[0];
const apiUrl = appUrl.includes('.local') ? 'http://api.kapflow.local' : appUrl.includes('staging') ? 'https://api-staging.kapflow.fr' : 'https://api.kapflow.fr';


async function init() {
    
    try {
        
        if(!kapid) throw new Error('Kap id missing from the script tag');
        if(!accountId) throw new Error('Account id missing from the script tag');

        // get kap data
        const kapResponse = await fetch(`${apiUrl}/api/kap/${kapid}`)
        if(!kapResponse.ok)  throw new Error('Network response was not ok');
        const kap = await kapResponse.json()

        // check if account has reached his limit or if paused / inactive / unpaid
        const isLimitReachedResponse = await fetch(`${apiUrl}/api/account/check-limit/kap/${kapid}`)
        if(!isLimitReachedResponse.ok)  throw new Error('Network response was not ok');
        const limits = await isLimitReachedResponse.json()
        if(limits.isLimitReached || limits.isUnpaidBills) throw new Error('unavailable')

        // increment views
        await fetch(`${apiUrl}/api/kap/views/${kapid}`, {
            method: 'PUT'
        })

        const form = formView(kap, appUrl)

        // insert form in dataKap div
        document.getElementById(dataKap).appendChild(form); 

        // input tel library configuration
        const input = document.querySelector("#phone");
        window.intlTelInput(input, {
            formatOnDisplay:true,
            initialCountry:"fr",
            nationalMode:false,
            utilsScript:"https://cdn.jsdelivr.net/npm/intl-tel-input@19.2.16/build/js/utils.js"
    });
        
    }
    catch(error) {
        let message = "une erreur est survenue"
        
        if(error.message === 'unavailable') message = "Cette page est indisponible pour le moment"

        const containerForm = document.getElementById(dataKap);
        containerForm.innerHTML = '';
        containerForm.appendChild(errorView(message))
    }
}

const sendForm = async ( e, form, kap ) => {

    e.preventDefault()
    const { firstname, lastname, email, phone } = e.target

    if(!firstname.value || !lastname.value || !email.value || !phone.value) {
        return form.querySelector('#error-msg').textContent = 'tous les champs doivent être remplis'
    }
    // check email
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) return form.querySelector('#error-msg').textContent = 'Adresse e-mail invalide'

    // check phone
    const phoneInput = form.querySelector('#phone');
    const iti = window.intlTelInputGlobals.getInstance(phoneInput);
    const number = iti.getNumber(intlTelInputUtils.numberFormat.E164);
    const isValid = number ? iti.isValidNumber() : false;
    if (!isValid ) return form.querySelector('#error-msg').textContent = 'Numéro de téléphone invalide'

    try {
        const kapContact = { 
            firstname: firstname.value, 
            lastname: lastname.value, 
            email: email.value, 
            phone: number, 
            kap: kapid, 
            account: accountId
        }
        await fetch('http://api.kapflow.local/api/contact/kap-contact', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(kapContact)
        })
        .then(res => {
            if(res.status === 200 || res.status === 201) {
                // display thank you page
                const thankYou = thankYouPageView(firstname.value, kap)
                const containerForm = document.getElementById(`kapform-${kap.id}`);
                containerForm.innerHTML = '';
                containerForm.appendChild(thankYou);
                return res.json()
            }
            else {
                if(res.status === 403) throw({message: 'Ce formulaire ne peux plus envoyer de contacts, veuillez contacter le support'})
                else throw ({message:'Une erreur inattendue s\'est produite'})
            }
        })
        .catch(error =>  {throw error})
    }
    catch(error) {
        const errorMessage = error?.message ? error.message : 'Une erreur inattendue s\'est produite'
        const containerForm = document.getElementById(`kapform-${kap.id}`);
        containerForm.innerHTML = '';
        containerForm.appendChild(errorView(errorMessage))
    }
}

const thankYouPageView = ( firstname, kap ) => {
    const container = document.createElement('div');

    const containerStyle = `
        position:relative; 
        background-position: center center; 
        background-size: cover;
        background-image:url('${kap.bgUrl}');
        height: 100%;
        min-height: 700px;
        font-family: sans-serif;
    `;
    const messageDivStyle = `
        position: absolute; 
        top: 50%; left: 50%; 
        transform: translate(-50%, -50%); 
        background-color: white; 
        padding: 70px; 
        border-radius: 15px; 
        gap:20px;
        display: flex; 
        flex-direction: column; 
        align-items: center
    `
    const linkStyle = `
        display: flex; 
        flex-direction: column; 
        align-items: center; 
        gap: 5px; 
        color: var(--logoBlue);
        text-decoration:none;
    `
    
    container.innerHTML = `
        <div style="${containerStyle}">
            <div>
                <div style="${messageDivStyle}">
                    <img src="${appUrl}/assets/gif/confirm-sms.gif" width="100px"/>
                    <h4 style="font-weight: 500; font-size: 22px;">Merci ${firstname} 🥳</h4>
                    <div style="display: flex; flex-direction: column; align-items: center; justify-content:center">
                        <p style="margin:0;text-align:center"> ${kap?.ressourceName || ""} arrive par SMS !</p>
                        <p style="margin:0">Dans quelques secondes sur votre numéro de téléphone.</p>
                    </div>
                    <a href="https://kapflow.fr" target="_blank" rel="noreferrer" style="${linkStyle}">
                        <img src="${appUrl}/assets/img/kapflow-sticker-blue.png" width="50px"/>
                        <p style="color:var(--logoBlue);margin:0">Powered by Kapflow</p>
                    </a>
                </div>
            </div>
        </div>
    `;
    return container;
}

const formView = ( kap ) => { 
    const container = document.createElement('div');
    container.setAttribute('id', 'kapForm')

    const formStyle = `
        display:flex;
        justify-content:center;
        font-family:sans-serif;
        flex-direction:column;
    `

    const ccontainerHeaderFormStyle = `
        display:flex;
        flex-direction:
        column; gap:20px
    `
    const inputStyle = `
        height:41px;
        border:solid 1px #E1E3EA;
        border-radius:6px;
        outline:0;
        box-sizing:border-box; 
        padding:0 20px;
        width:100%;
    `

    const buttonStyle = `
        background-color:#1E1E1E; 
        color:#FEFEFE; 
        cursor:pointer; 
        padding:12px 20px; 
        font-size:14px;
        border-radius:6px; 
        border-style:none
    `

    container.innerHTML = `
    <div>
        <form style="${formStyle}">
            <div class="containerHeaderForm" style="display:flex;flex-direction:column; align-items:center">
                <p>Remplissez le formulaire pour accéder à ${kap.ressourceName} - attention vous allez recevoir le lien par SMS ▽</p>
            </div>
            <div style="${ccontainerHeaderFormStyle}">
                <input required type='text' id='firstname' placeholder='Votre prénom *' style='${inputStyle}' />
                <input required type='text' id='lastname' placeholder='Votre nom *' style='${inputStyle}' />
                <input required type='text' id='email' placeholder='Adresse e-mail *' style='${inputStyle}' />
                <input required type='tel' id='phone' placeholder='Numéro de téléphone*' style='${inputStyle} padding: 0 50px' />
                <button type='submit' style='${buttonStyle}'>Recevoir par SMS</button>
            </div>
            <p id="error-msg" style="color:#CE011F;text-align:center"></p>
        </form>
    </div>
    `;

    // attach submit event to form
    container.querySelector('form').addEventListener('submit', (e) => sendForm(e, container, kap, appUrl));
        
    // attach event to all input to remove error message
    container.querySelectorAll('input').forEach(input => {
        input.addEventListener('focus', () => container.querySelector('#error-msg').textContent = '')
    })

    const button = container.querySelector('button');
    button.addEventListener('mouseenter', () => button.style.backgroundColor = '#333')
    button.addEventListener('mouseleave', () => button.style.backgroundColor = '#1E1E1E');

    return container;
}

const errorView = (message) => {
    const container = document.createElement('div');

    const containerStyle = `
        display:flex; 
        flex-direction:column;
        justify-content:center; 
        align-items:center; 
        gap:30px;
        height:100%;
        min-height: 700px;
    `
    container.innerHTML = `
        <div style="${containerStyle}">
            <svg width=60 height=60 viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g clipPath="url(#clip0_527_468)">
                    <path d="M50.8596 50.8596C45.3273 56.392 37.8239 59.5 30 59.5C22.1761 59.5 14.6727 56.392 9.14035 50.8596C3.60803 45.3273 0.5 37.8239 0.5 30C0.5 22.1761 3.60803 14.6727 9.14035 9.14035C14.6727 3.60803 22.1761 0.5 30 0.5C37.8239 0.5 45.3273 3.60803 50.8596 9.14035C56.392 14.6727 59.5 22.1761 59.5 30C59.5 37.8239 56.392 45.3273 50.8596 50.8596ZM24.8348 20.155C23.5484 18.8561 21.4507 18.8589 20.1552 20.1533C18.8558 21.44 18.8588 23.5386 20.1543 24.834L25.3085 29.9883L20.1562 35.1407C20.1558 35.141 20.1554 35.1414 20.155 35.1418C18.8534 36.4308 18.8736 38.5279 20.1524 39.8204C21.4389 41.1208 23.5382 41.1181 24.834 39.8223L29.9883 34.668L35.1407 39.8204C35.141 39.8208 35.1414 39.8212 35.1418 39.8215C36.4308 41.1232 38.5279 41.103 39.8204 39.8242C41.1208 38.5376 41.1181 36.4383 39.8223 35.1425L34.668 29.9883L39.8204 24.8359C39.8208 24.8355 39.8212 24.8352 39.8215 24.8348C41.1232 23.5458 41.103 21.4487 39.8242 20.1562C38.5376 18.8558 36.4383 18.8585 35.1425 20.1543L29.9883 25.3085L24.8359 20.1562C24.8355 20.1558 24.8352 20.1554 24.8348 20.155Z" fill="#FFE9EC" stroke="#CE011F"/>
                </g>
                <defs>
                    <clipPath id="clip0_527_468">
                        <rect width="60" height="60" fill="white"/>
                    </clipPath>
                </defs>
            </svg>
            <p style="font-family:sans-serif">${message}</p>
        </div>
    `;
    return container;
}

