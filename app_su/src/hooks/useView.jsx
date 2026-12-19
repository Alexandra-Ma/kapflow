import { ViewContext } from "@/contexts/ViewContext"
import { useContext } from "react"

const useView = () => {
    const { activeView, changeView } = useContext(ViewContext)

    return { activeView, changeView }
}

export default useView