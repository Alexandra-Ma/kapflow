
import Loader from "../Components/Loader/Loader";

const useLoadingContent = (isLoadingStates) => {

    const isLoading = isLoadingStates.reduce((acc, state) => acc + state, 0)

    const LoadingContent = ({ children }) => {
        if (isLoading) {
            return <Loader />;
        }
        return <>{children}</>;
    };

    return LoadingContent;
};

export default useLoadingContent;
