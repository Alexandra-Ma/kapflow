
// import { useEffect, useState } from "react"
import { notFound, redirect } from "next/navigation";


export default async function Ressource ( params ) {

    if(!params.searchParams.c) return notFound()

    const imageUrl = await getData(params.searchParams.c)

    return (
        <div>
            <img src={imageUrl} width={500} height={500} alt="Picture" />
        </div>
    )

}

async function getData(contactId) {


    const res = await fetch(`${process.env.API_URL}/api/contact/${contactId}`)
    
    if (!res.ok) return notFound()
    
    const contact = await res.json()

    if(!contact) return notFound()

    const kap = contact.kap

    if(!kap) return notFound()

    await fetch(`${process.env.API_URL}/api/contact/${contactId}/increment-resource-views`, {method:'PUT'})

    const ressourceUrl = kap.ressourceUrl

    const resourceType = getResourceType(ressourceUrl)

    if(resourceType === types.link ) {

        let url = ressourceUrl + "?";
        if(kap.isQueryParamPhone) url += `phone=${contact.phone}&`;
        if(kap.isQueryParamEmail) url += `email=${contact.email}&`;

        return redirect (url, 'push')
    }
    else if( resourceType === types.undefined ) return notFound()
    else if( resourceType === types.pdf || resourceType === types.img) return redirect (ressourceUrl, 'push')
    else return ressourceUrl
}

const types = {
    pdf: "pdf",
    img: "img",
    link: "link",
    undefined: "undefined"
}

const getResourceType = url => {

    const splitUrl = url.split("/uploads")
    
    const resourceName = url.split("uploads/")[splitUrl.length - 1]

    const imgTypes = ["png", "jpg", "jpeg", "gif", "svg", "webp", "raw"]

    if(resourceName.startsWith("kapfile")) {
        const type = url.split(".")
        const extension = type[type.length - 1]
        if(extension === "pdf") return types.pdf
        else if(imgTypes.includes(extension)) return types.img
        else return types.undefined
    }

    else return types.link

}

