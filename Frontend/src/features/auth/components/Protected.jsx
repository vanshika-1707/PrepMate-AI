import { useAuth } from "../hooks/useAuth";
import { Navigate } from "react-router";
import DotSpinnerScreen from "../../../components/DotSpinnerScreen";

const Protected = ({children}) => {
    const { loading, user } = useAuth()

    if(loading){
        return <DotSpinnerScreen />
    }

    if(!user){
        return <Navigate to="/login" />
    }
    
    return children

}

export default Protected