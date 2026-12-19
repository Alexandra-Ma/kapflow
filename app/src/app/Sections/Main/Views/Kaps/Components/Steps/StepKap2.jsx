import Button from '@/app/Components/Button/Button';
import CrossMark_s from '@/app/Components/Icons/CrossMark_s';
import Pencil_s from '@/app/Components/Icons/Pencil_s';
import Input from '@/app/Components/Input/Input';
import PicturePreview from '@/app/Components/PicturePreview/PicturePreview';
import { useTabContext } from '@/app/Context/TabContext';
import useAccount from '@/app/Hook/useAccount';
import stepStyle from '@/app/Sections/Main/Views/Kaps/Components/Steps/steps.module.css';
import globalStyles from '@/app/styles/globals.module.css';
import { useState } from 'react';


const StepKap2 = ({ onNextStep, currentKap, onPreviousStep }) => {

	const { kap, setKap } = currentKap
	const { changeTab } = useTabContext();
	const { pakFeatures } = useAccount()
	const hasQueryParamsFeature = pakFeatures?.find( pakFeat => (pakFeat.feature.name === 'query_parameters' && pakFeat.isActive === true))	
	const hasWebhookFeature = pakFeatures?.find( pakFeat => (pakFeat.feature.name === 'webhook' && pakFeat.isActive === true))

	const [errors, setErrors] = useState({})
	const [ressourceView, setRessourceView] = useState({
		file: !(kap?.ressourceUrl) || (!(kap?.ressourceUrl instanceof File) && kap?.ressourceUrl?.includes("kapfile") )|| kap?.ressourceUrl instanceof File, 
		externalUrl:  !(kap?.ressourceUrl) || (kap?.ressourceUrl && !(kap?.ressourceUrl instanceof File) && !kap.ressourceUrl?.includes("kapfile"))
	}) 

	const isFile = (kap?.ressourceUrl && kap.ressourceUrl instanceof File) || (kap?.ressourceUrl && !(kap.ressourceUrl instanceof File) && kap.ressourceUrl?.includes("kapfile"))
	const fileType = isFile ? kap?.ressourceUrl instanceof File ? kap?.ressourceUrl?.type : kap?.ressourceUrl?.split(".").pop() : null
	
	const handleChangeErrors = (name) => setErrors({ ...errors, [name]: "" })
	
	const handleRessourceName = e => {
		const { value } = e.target;
		handleChangeErrors("ressourceName")
		setKap({ ...kap, ressourceName: value })
	}

	const handleImportFile = (e) => {
		handleChangeErrors("ressourceUrl")
		setRessourceView({ file: true, externalUrl: false })
		setKap({ ...kap, ressourceUrl: e.target.files[0], isQueryParamPhone: false, isQueryParamEmail: false })
		checkSize('ressourceUrl', e.target.files[0], 1024 * (5 * 1024))
		e.target.value = null;
	}

	const deleteImage = (e) => {
		e.preventDefault()
		handleChangeErrors("ressourceUrl")
		setRessourceView({ file: true, externalUrl: true })
		setKap({ ...kap, ressourceUrl: null })
	}

	const handleRessourceUrlChange = e => {
		const { value } = e.target;
		handleChangeErrors("ressourceUrl")
		setRessourceView({ file: !value, externalUrl: true})
		setKap({ ...kap, ressourceUrl: value ? value : null })
	}

	const handleContinue = () => {
		const valid = validStep()
		if (valid) onNextStep()
	}

	const validStep = () => {
		const isRessourceNameValid = !!kap.ressourceName;
		!kap.ressourceName && setErrors((errors) => ({ ...errors, ressourceName: "Veuillez renseigner le nom de votre ressource" }))

		const isRessourceUrlValid = !!kap.ressourceUrl;
		!kap.ressourceUrl && setErrors((errors) => ({ ...errors, ressourceUrl: "Veuillez renseigner une ressource" }))

		const noErrors = !errors?.ressourceUrl
		return isRessourceNameValid && isRessourceUrlValid && noErrors;
	};

	const checkSize = (name, file, maxSize) => {
		const validSize = file.size < maxSize
		if (!validSize)
			setErrors({ ...errors, [name]: `Votre fichier est supérieur à la taille maximale autorisée. (${convertToMo(maxSize)} mo)` })
	}

	return (
		<div className={stepStyle.form}>

			{/* RESSOURCE NAME */}
			<div className={stepStyle.sectionForm}>
				<label className={stepStyle.inputName}>Nom de votre ressource <span className={stepStyle.redAsterisk}>*</span></label>
				<Input name="ressourceName" onChange={handleRessourceName} type='text' placeholder='Exemple: 101 idées de Business' defaultValue={kap?.ressourceName} />
				<p className={stepStyle.errorMessage}>{errors.ressourceName}</p>
			</div>

			{/* RESSOURCE FILE / URL */}
			{
				ressourceView.file &&
				<div className={stepStyle.sectionForm}>
					<div className={stepStyle.inputName}>
						<p>Fichier de votre ressource (facultatif)</p>
					</div>
					<div className={stepStyle.imgContainer}>
						<div className={stepStyle.relative}>
							<Input onChange={handleImportFile}  type="file" accept="image/png, image/jpeg, application/pdf" className={stepStyle.inputFile} id='ressourceFile' name='ressourceFile' />
							{ isFile && !fileType.includes("pdf") && <PicturePreview file={kap.ressourceUrl} style={stepStyle.picturePreview} /> }
							{ isFile && fileType.includes("pdf")  && <PdfPreview pdfSrc={kap.ressourceUrl} />}
							
							<label className={kap?.ressourceUrl ? stepStyle.editFile : globalStyles.buttonSecondary} htmlFor='ressourceFile'>
								{ isFile ? 
								<>
									<Pencil_s /> 
									{kap.ressourceUrl && <CrossMark_s onClick={deleteImage} />}
								</> 
								: 'Choisir un fichier' 
								}
							</label>
						</div>  
					</div>
        
					<p className={stepStyle.inputInfo}>{kap?.ressourceUrl instanceof File ? kap?.ressourceUrl?.name : kap?.ressourceUrl && kap?.ressourceUrl.split("/").pop()}</p>
					<p className={stepStyle.inputInfo}>C'est un lien URL que votre lead recevra par SMS, vous pouvez rediriger vers un PDF, une image ...</p>
					<p className={stepStyle.inputInfo}>Taille maximum 5 Mo</p>
				</div>
			}
			{ ressourceView.externalUrl && ressourceView.file && <p>OU</p> }
			{
				ressourceView.externalUrl &&
				<div className={stepStyle.sectionForm}>
					<div className={stepStyle.inputName}>Lien URL de votre ressource (facultatif)</div>
					<Input name="ressourceUrl" onChange={handleRessourceUrlChange} type='text' placeholder='Exemple: http://typeform.com/quiz' defaultValue={kap.ressourceUrl}/>
					<p className={stepStyle.inputInfo}>C'est le lien URL que votre lead recevra par SMS, vous pouvez rediriger vers des liens, des quiz,</p>
					<p className={stepStyle.inputInfo}>Google Drive, page Notion ...Soyez creatif</p>
				</div>
			}

			{/* RESSOURCE PARAMS CHECKBOXES */}
			<div className={stepStyle.sectionForm}>
				<div className={stepStyle.inputName}>Paramètre(s) à insérer sur l'URL de la ressource (facultatif)</div>
				{
					hasQueryParamsFeature ?
					<>
					<div className={`${stepStyle.checkbox} ${kap.isQueryParamPhone && stepStyle.isChecked}`}>
						<label>
							<input type='checkbox' checked={kap?.isQueryParamPhone} onChange={(e) => setKap({ ...kap, isQueryParamPhone: e.target.checked })}/>
							Téléphone
						</label>
					</div>
					<div className={`${stepStyle.checkbox} ${kap.isQueryParamEmail && stepStyle.isChecked}`}>
						<label>
							<input type='checkbox' checked={kap?.isQueryParamEmail} onChange={(e) => setKap({ ...kap, isQueryParamEmail: e.target.checked })}/>
							Email
						</label>
					</div>
					</>
					:
					<>
					<div className={`${stepStyle.checkbox} ${stepStyle.notAllowed} ${stepStyle.isChecked}`}>
						<label>
							<input type='checkbox' checked disabled/>
							Téléphone
						</label>
					</div>
					<div className={`${stepStyle.checkbox} ${stepStyle.notAllowed} ${stepStyle.isChecked}`}>
						<label>
							<input type='checkbox' checked disabled/>
							Email
						</label>
					</div>
					<p className={`${stepStyle.inputInfo} ${stepStyle.toSub}`}>Votre abonnement actuel ne vous permet pas d'accéder à cette fonctionnalité. <span onClick={() => changeTab("Abonnement")}>Changer d'abonnement</span></p>
					</>
				}
				
			</div>

			{/* WEBHOOK */}
			<div className={stepStyle.sectionForm}>
				
				<div className={stepStyle.inputName}>Lien de votre webhook Zapier, Make... (facultatif)</div>
					{
						hasWebhookFeature ?
						<>
							<Input name="redirectionUrl" onChange={(e) => setKap({ ...kap, redirectionUrl: e.target.value })} type='text' placeholder='Exemple: http://typeform.com/quiz' defaultValue={kap?.redirectionUrl || ""}/>
							<p className={stepStyle.inputInfo}>C'est un lien pour récupérer vos contacts et les intégrer dans vos scénarios Zapier, Make...</p>
						</>
						:
						<>
							<Input name="redirectionUrl" type='text' placeholder="Exemple: http://typeform.com/quiz" disabled className={stepStyle.notAllowed} />
							<p className={`${stepStyle.inputInfo} ${stepStyle.toSub}`}>Votre abonnement actuel ne vous permet pas d'accéder à cette fonctionnalité. <span onClick={() => changeTab("Abonnement")}>Changer d'abonnement</span></p>
						</>
						
					}
					
				<div/>
				
			</div>
			
			<div className={stepStyle.sectionForm}>
				<p className={stepStyle.errorMessage}>{errors.ressourceUrl}</p>
			</div>

			{/* NAVIGATION BUTTONS */}
			<div className={stepStyle.containerBtn}>
				<div className={stepStyle.btn}>
					<Button onClick={onPreviousStep} variant="buttonSecondary">Retour</Button>
				</div>
				<div className={stepStyle.btn}>
					<Button onClick={handleContinue}>Continuer</Button>
				</div>
			</div>
		</div >
	)};

	export default StepKap2;


const convertToMo = (size) => {
return (size / (1024 * 1024)).toFixed(2)
}

const PdfPreview = ({ pdfSrc }) => {
	const src = pdfSrc instanceof File ? URL.createObjectURL(pdfSrc) : pdfSrc	
	return <iframe src={src} width="100%" height="600px"></iframe>
}

