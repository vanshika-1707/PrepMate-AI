/*
 * From Uiverse.io by xXJollyHAKERXx - https://uiverse.io/xXJollyHAKERXx/lucky-falcon-75
 * MIT License, Copyright (c) xXJollyHAKERXx
 */

import './LoadingScreen.scss';

const LoadingScreen = ({ overlay = false }) => {
    return (
        <main
            className={`uiverse-loader-screen ${overlay ? 'uiverse-loader-screen--overlay' : ''}`.trim()}
            aria-busy="true"
            aria-label="Loading"
        >
            <div className="uiverse-loader-screen__spinner" aria-hidden="true">
                <div className="uiverse-loader-screen__spinner-inner" />
            </div>
        </main>
    );
};

export default LoadingScreen;

