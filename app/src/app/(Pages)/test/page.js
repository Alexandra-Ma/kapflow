'use client';

import React, { useEffect } from 'react';
import TestSection from '@/app/Sections/Test/Test';
import { useModal } from '@/app/Hook/useModal';
import BankCardForm from '@/app/Components/BankCardForm/BankCardForm';

const Test = () => {
    const pageModal = useModal();

	useEffect(() => {
		pageModal.setContent(<p>pouet</p>);
	}, []);

    const onCardSubmit = res => {
    }

    return (
        <>

            <pageModal.Modal />
            <BankCardForm onSubmitSuccess={onCardSubmit}/>

            <TestSection />
        </>
    );
};

export default Test;
