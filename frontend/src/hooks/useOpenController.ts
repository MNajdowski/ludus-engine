import { useState } from "react"

export type OpenControllerProps = {
    isOpen: boolean;
    handleOpen: () => void
    handleClose: () => void
    handleToggle: () => void
}

const useOpenController = (defaultOpen = false): OpenControllerProps => {
    const [isOpen, setIsOpen] = useState(defaultOpen)

    const handleOpen = () => setIsOpen(true)
    const handleClose = () => setIsOpen(false)
    const handleToggle = () => setIsOpen(current => !current)

    return {isOpen, handleOpen, handleClose, handleToggle}
}

export default useOpenController