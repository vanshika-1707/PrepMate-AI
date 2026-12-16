/*
 * From Uiverse.io by Tsiangana - https://uiverse.io/Tsiangana/tall-duck-28
 * MIT License, Copyright (c) Tsiangana (Tsiangana Zau)
 */

import './DotSpinnerScreen.scss';

const DotSpinnerScreen = () => {
    return (
        <main className="uiverse-dot-screen" aria-busy="true" aria-label="Loading">
            <div className="uiverse-dot-spinner">
                <div className="uiverse-dot-spinner__dot" />
                <div className="uiverse-dot-spinner__dot" />
                <div className="uiverse-dot-spinner__dot" />
                <div className="uiverse-dot-spinner__dot" />
                <div className="uiverse-dot-spinner__dot" />
                <div className="uiverse-dot-spinner__dot" />
                <div className="uiverse-dot-spinner__dot" />
                <div className="uiverse-dot-spinner__dot" />
            </div>
        </main>
    );
};

export default DotSpinnerScreen;
