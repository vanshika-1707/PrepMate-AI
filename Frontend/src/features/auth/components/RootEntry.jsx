import { useAuth } from "../hooks/useAuth";
import Home from "../../interview/pages/Home";
import Landing from "../../landing/pages/Landing";
import DotSpinnerScreen from "../../../components/DotSpinnerScreen";

const RootEntry = () => {
    const { loading, user } = useAuth();

    if (loading) {
        return <DotSpinnerScreen />;
    }

    return user ? <Home /> : <Landing />;
};

export default RootEntry;
