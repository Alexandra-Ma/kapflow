
import CreatingKap from './KapWorkflow/CreatingKap/CreatingKap';
import KapsList from './KapWorkflow/KapsGenerate/KapsList';

const Kaps = ({ kapEdit, createMode }) => {

    return (
        <>
            {createMode ? <CreatingKap kapEdit={kapEdit} /> : <KapsList />}
        </>


    );
};

export default Kaps;
