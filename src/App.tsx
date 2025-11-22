
import './App.css'
import { GraphManager } from './graph/Manager'
import { PreviewCanvas } from './Previewcanvas'
import FunctionEditor from './func/FunctionEditor';
import { AddFunctionButton } from './func/AddFunctionButton';
import React, { useCallback, useMemo, useState } from 'react';
function App() {
    const manager = useMemo(() => new GraphManager(), []);
    // manager の変更を強制的にトラッキングするためのステート
    const [, setUpdateKey] = useState(0);

    // manager.notifyChange に設定する強制更新関数
    const forceUpdate = useCallback(() => {
        //console.log("✅ forceUpdate: Appの再レンダリングをトリガーします");
        setUpdateKey(k => k + 1);
    }, []);

    // manager のインスタンスが固定された後、forceUpdate を設定
    React.useEffect(() => {
        manager.notifyChange = forceUpdate;
    }, [manager, forceUpdate]);
    const funcs = manager.funcs
    return (
        <>
            <PreviewCanvas funcs={funcs} />
            <div className='w-1/3 overflow-y-auto h-full'>
                <AddFunctionButton manager={manager} />
                {
                    manager.getFuncs().map((func) => {
                        return (
                            <FunctionEditor key={func.uuid} func={func} manager={manager}>
                            </FunctionEditor>
                        );
                    })
                }
            </div>
        </>
    )
}

export default App
