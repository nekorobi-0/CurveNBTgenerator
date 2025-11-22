import { GraphManager } from "../../graph/Manager"
import { DerivativeWrapper, RotateFunction, ScaleFunction, TranslateFunction } from "../Function"
import FunctionBuilder from "../FunctionBuilder"
import React from "react"
import TransformedFunction from "../TransformedFunction"
import { number } from "framer-motion"
import Vec2D from "../Vec2D"
import type { Tree } from "../../graph/Tree"

export const Circle: React.FC<{ manager: GraphManager, uuid: string }> = ({ manager, uuid }) => {
    const func = manager.getFunc(uuid);
    const isfuncTransformed = func instanceof TransformedFunction;
    const [initialFuncF, initialFuncG] = React.useMemo(() => FunctionBuilder("circle"), isfuncTransformed ? [func.xFunc, func.yFunc] : [undefined, undefined]);
    const [rotate, setRotate] = React.useState(isfuncTransformed ? func.rotate : 0);
    const [offsetRotation, setOffsetRotation] = React.useState(0)
    const [scale, setScale] = React.useState(isfuncTransformed ? func.scale : 10);
    const [offsetX, setOffsetX] = React.useState(isfuncTransformed ? func.offsetX : 0);
    const [offsetY, setOffsetY] = React.useState(isfuncTransformed ? func.offsetY : 0);
    const [range, setRange] = React.useState<[number, number]>([0, 1]);
    const [width, setWidth] = React.useState(5)
    const [parentUUID, setParentUUID] = React.useState(manager.tree.serchUUIDLocation(uuid)?.parent?.getUUID() ?? "?++*")
    const [offsetL, setOffsetL] = React.useState(isfuncTransformed ? func.offsetL : 0)
    const [offsetW, setoffsetW] = React.useState(isfuncTransformed ? func.offsetW : 0)
    //const [, forceUpdate] = React.useState(0);
    // 🌟 修正箇所 1: 関数の追加（副作用）を useEffect に移動
    React.useEffect(() => {
        // 関数がまだ登録されていない場合にのみ追加する
        if (!manager.hasFunc(uuid)) {
            manager.addFunction(new TransformedFunction(
                initialFuncF, initialFuncG, range, manager, "circle", width / 2, uuid, scale, offsetX, offsetY, rotate));
        }
    }, [manager, uuid, initialFuncF, initialFuncG]);

    // funcの取得はレンダリングロジックの外側で安全に行う

    // funcがnullの場合はレンダリングしない（最初のレンダリングでまだ追加されていない可能性があるため）
    if (func == null) {
        // 関数追加の副作用がuseEffectで実行されるのを待つ
        return <div>Initializing Function...</div>;
    }
    const setOffset = (length: number | null = null, width: number | null = null, rotation: number | null = null) => {
        if (!func) return;
        const lengthVal = length ?? offsetL;
        const widthVal = width ?? offsetW;
        const rotationVal = rotation ?? offsetRotation

        const parent = manager.tree.serchUUIDLocation(uuid)?.parent?.func;
        let offset
        if (parent) {
            offset = parent.getXY(parent.range[1])
                .sub(new Vec2D(...func.getTransformedwithparam(func.rotate, [0, 0], func.scale, func.mirror).map((value) => { return value.func(func.range[0]) }) as [number, number]))
                .add(func.getPairDerivativeFunc()(func.range[0]).rotate(Math.PI / 2).normalize().mulscl(offsetW))
            setOffsetX(offset.x)
            setOffsetY(offset.y)
            func.offsetX = offset.x
            func.offsetY = offset.y
            let nowangle = func.getAngleOriginal()(func.range[0])
            let ang = parent.getAngle()(parent.range[1])
            setRotate(ang - nowangle + rotationVal)
            func.updateFunc()
        }
        setOffsetL(lengthVal);
        setoffsetW(widthVal);
        setOffsetRotation(rotationVal)
        manager.tree.serchUUIDLocation(uuid)?.children.forEach((value: Tree) => {
            value.func.offsetUpdater()
        })
    }

    // 🌟 修正箇所 2: 変換関数の設定と通知も useEffect に移動
    // 依存配列内の値が変更されたときにのみ実行される
    React.useEffect(() => {
        // funcがまだ存在しない場合は何もしない（上記でチェック済みだが念のため）
        if (func == null) return;

        func.range = range;
        func.offsetX = offsetX;
        func.offsetY = offsetY;
        func.rotate = rotate;
        func.scale = Math.abs(scale);
        func.mirror = scale > 0 ? null : "y"
        func.sideline = width
        func.updateFunc()
        func.offsetUpdater = setOffset

        // 描画を更新するためにマネージャに通知
        manager.updateFunctionsList();

    }, [uuid, initialFuncF, initialFuncG, rotate, scale, offsetX, offsetY, func, manager, width, offsetW, offsetL]); // 依存配列にfuncとmanagerを追加

    React.useEffect(() => {
        setOffset();
    }, [rotate, scale, func, manager, range, uuid, offsetL, offsetW, parentUUID]);
    React.useEffect(() => {
        if (func == null) return;
        func.range = range;
        manager.updateFunctionsList();
    }, [range, func, manager]);
    return (
        <div style={{ padding: '20px' }}>
            <div style={{ display: 'grid', gap: '5px', maxWidth: '300px' }}>
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    Parent:
                    <select
                        value={parentUUID}
                        onChange={(e) => {
                            manager.changeParent(uuid, e.target.value);
                            setParentUUID(e.target.value)
                        }}
                        style={{ width: '120px', padding: '5px' }}
                    >
                        {manager.getFuncs()
                            .filter(f => f.uuid !== uuid)
                            .map(f => (
                                <option key={f.uuid} value={f.uuid}>
                                    {f.type + " " + f.uuid}
                                </option>
                            ))}
                    </select>
                </label>
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    Width:
                    <input
                        type="number"
                        defaultValue={width}
                        min={1}
                        onChange={(e) => {
                            setWidth(parseFloat(e.target.value) || 0);
                            if (func instanceof TransformedFunction) {
                                func.sideline = parseFloat(e.target.value) / 2 || 0;
                                manager.updateFunctionsList();
                            }
                        }}
                        style={{ width: '120px', padding: '5px' }}
                    />
                </label>
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    OffsetWidth:
                    <input
                        type="number"
                        defaultValue={offsetW}
                        onChange={(e) => {
                            setOffset(null, parseFloat(e.target.value) || 0, null);
                        }}
                        style={{ width: '120px', padding: '5px' }}
                    />
                </label>
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    OffsetLength:
                    <input
                        type="number"
                        defaultValue={offsetL}
                        onChange={(e) => {
                            setOffset(parseFloat(e.target.value) || 0, null, null);
                        }}
                        style={{ width: '120px', padding: '5px' }}
                    />
                </label>
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    Radius:
                    <input
                        type="number"
                        defaultValue={scale}
                        onChange={(e) => {
                            setScale(parseFloat(e.target.value) || 1);
                        }}
                        style={{ width: '120px', padding: '5px' }}
                    />
                </label>
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    Rotation (degrees):
                    <input
                        type="number"
                        defaultValue={offsetRotation}
                        onChange={(e) => {
                            setOffset(null, null, (parseFloat(e.target.value) || 0) * Math.PI / 180);
                        }}
                        style={{ width: '120px', padding: '5px' }}
                    />
                </label>
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    Range Start:
                    <input
                        type="number"
                        defaultValue={range[0]}
                        onChange={(e) => {
                            setRange(prev => [parseFloat(e.target.value) || 0, prev[1]]);
                        }}
                        style={{ width: '120px', padding: '5px' }}
                    />
                </label>
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    Range End:
                    <input
                        type="number"
                        defaultValue={range[1]}
                        onChange={(e) => {
                            setRange(prev => [prev[0], parseFloat(e.target.value) || 0]);
                        }}
                        style={{ width: '120px', padding: '5px' }}
                    />
                </label>
            </div>
        </div>
    )
}