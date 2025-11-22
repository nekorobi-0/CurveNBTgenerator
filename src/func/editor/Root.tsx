import { GraphManager } from "../../graph/Manager"
import { DerivativeWrapper, TranslateFunction } from "../Function"
import React from "react"
import TransformedFunction from "../TransformedFunction"
import RootFunction from "../RootFunction"
import { slicedUUID } from "../../slicedUUID"
import DerivativeFunction from "../DerivativeFunction"
import type { Tree } from "../../graph/Tree"

export const Root: React.FC<{ manager: GraphManager, uuid: string }> = ({ manager, uuid }) => {
    const func = manager.getFunc(uuid);
    const isfuncTransformed = func instanceof TransformedFunction;
    const [offsetX, setOffsetX] = React.useState(isfuncTransformed ? func.offsetX : 0);
    const [offsetY, setOffsetY] = React.useState(isfuncTransformed ? func.offsetY : 0);
    const [parentUUID, setParentUUID] = React.useState(manager.tree.serchUUIDLocation(uuid)?.parent?.getUUID() ?? "?++*")
    //const [, forceUpdate] = React.useState(0);
    // 🌟 修正箇所 1: 関数の追加（副作用）を useEffect に移動
    React.useEffect(() => {
        // 関数がまだ登録されていない場合にのみ追加する
        if (!manager.hasFunc(uuid)) {
            manager.addFunction(new RootFunction(manager, slicedUUID()));
        }
    }, [manager, uuid]);

    // funcの取得はレンダリングロジックの外側で安全に行う

    // funcがnullの場合はレンダリングしない（最初のレンダリングでまだ追加されていない可能性があるため）
    if (func == null) {
        // 関数追加の副作用がuseEffectで実行されるのを待つ
        return <div>Initializing Function...</div>;
    }

    // 🌟 修正箇所 2: 変換関数の設定と通知も useEffect に移動
    // 依存配列内の値が変更されたときにのみ実行される
    React.useEffect(() => {
        // funcがまだ存在しない場合は何もしない（上記でチェック済みだが念のため）
        if (func == null) return;

        console.log(manager.getFuncs());
        [func.xFunc, func.yFunc] =
            DerivativeWrapper(TranslateFunction, [new DerivativeFunction(null), new DerivativeFunction(null)], offsetX, offsetY);
        if (func instanceof TransformedFunction) {
            func.offsetX = offsetX;
            func.offsetY = offsetY;
        }

        // 描画を更新するためにマネージャに通知
        manager.updateFunctionsList();
        manager.tree.serchUUIDLocation(uuid)?.children.forEach((value: Tree) => {
            value.func.offsetUpdater()
        })

    }, [uuid, offsetX, offsetY, func, manager]); // 依存配列にfuncとmanagerを追加
    return (
        <div style={{ padding: '10px' }}>
            <div style={{ display: 'grid', gap: '5px' }}>
                <label className='grid justify-end grid-cols-4'>
                    <div className="">Center X:</div>
                    <div className="max-w-[120px] justify-self-end">
                        <input
                            type="number"
                            defaultValue={offsetX}
                            onChange={(e) => {
                                setOffsetX(parseFloat(e.target.value) || 0);
                            }}
                            className="w-full h-full p-1"
                        />
                    </div>
                    <div className="pl-4">Center Y:</div>
                    <div className="max-w-[120px] justify-self-end">
                        <input
                            type="number"
                            defaultValue={offsetY}
                            onChange={(e) => {
                                setOffsetY(parseFloat(e.target.value) || 0);
                            }}
                            className="w-full h-full p-1"
                        />
                    </div>
                </label>
                
            </div>
        </div>
    )
}