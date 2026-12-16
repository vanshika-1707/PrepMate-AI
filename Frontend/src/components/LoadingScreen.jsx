/*
 * From Uiverse.io by kennyotsu - https://uiverse.io/kennyotsu/fresh-lizard-20
 * MIT License, Copyright (c) kennyotsu (kotsu)
 */

import './LoadingScreen.scss';

const LoadingScreen = ({ overlay = false }) => {
    return (
        <main
            className={`uiverse-loader-screen ${overlay ? 'uiverse-loader-screen--overlay' : ''}`.trim()}
            aria-busy="true"
            aria-label="Loading"
        >
            <div className="uiverse-loader-card">
                <div className="uiverse-loader">
                    <p>loading</p>
                    <div className="uiverse-loader__words">
                        <span className="uiverse-loader__word">buttons</span>
                        <span className="uiverse-loader__word">forms</span>
                        <span className="uiverse-loader__word">switches</span>
                        <span className="uiverse-loader__word">cards</span>
                        <span className="uiverse-loader__word">buttons</span>
                    </div>
                </div>
            </div>
        </main>
    );
};

export default LoadingScreen;

