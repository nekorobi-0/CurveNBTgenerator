import type { GraphManager } from "../graph/Manager";
import DerivativeFunction from "./DerivativeFunction";
import { DrawAbleFunction } from "./DrawableFunction";
import Vec2D from "./Vec2D";
import { PairDerivativeFunction } from "./PairDerivativeFunction";

export default class TransformedFunction extends DrawAbleFunction {
    offsetX: number
    offsetY: number
    rotate: number
    scale: number
    offsetW: number
    offsetL: number
    offsetR: number
    originalx: DerivativeFunction
    originaly: DerivativeFunction
    pairfunc: PairDerivativeFunction
    mirror: null | 'x' | 'y'
    endheight: number
    endslope: number
    startheight: number
    startslope: number
    offsetUpdater: () => void
    constructor(
        x: DerivativeFunction, y: DerivativeFunction, range: [number, number], graphManager: GraphManager, type: string, sideline: number, uuid?: string,
        scale: number = 1, offsetX: number = 0, offsetY: number = 0, rotate: number = 0, offsetL: number = 0, offsetW: number = 0, offsetR: number = 0, mirror: null | 'x' | 'y' = null
    ) {
        super(x, y, range, graphManager, type, sideline, uuid);
        this.originalx = x
        this.originaly = y
        this.offsetX = offsetX;
        this.offsetY = offsetY;
        this.rotate = rotate;
        this.scale = scale;
        this.offsetL = offsetL
        this.offsetW = offsetW;
        this.offsetR = offsetR;
        this.pairfunc = new PairDerivativeFunction(x, y)
        this.mirror = mirror
        this.updateFunc()
        this.offsetUpdater = () => { }
        this.endheight = 0
        this.endslope = 0
        this.startheight = 0
        this.startslope = 0
    }
    updateFunc() {
        [this.xFunc, this.yFunc] = this.getTransformed()
    }
    getTransformed(): [DerivativeFunction, DerivativeFunction] {
        return this.pairfunc.getTransformedwithParam(this.rotate, [this.offsetX, this.offsetY], this.scale, this.mirror)
    }
    getTransformedwithparam(rotate: number, offset: [number, number], scale: number, mirror: null | 'x' | 'y' = null) {
        return this.pairfunc.getTransformedwithParam(rotate, offset, scale, mirror)
    }
    getAngle() {
        return (t: number) => this.getPairDerivativeFunc()(t).getAng()
    }
    getAngleOriginal() {
        return (t: number) => new Vec2D(this.originalx.getDerivativeFunc()(t), this.originaly.getDerivativeFunc()(t)).getAng()
    }
    getPairDerivativeFunc(n_derivative?: number): (t: number) => Vec2D {
        const [xd, yd] = this.pairfunc.getDerivativewithParam(this.rotate, this.scale, this.mirror, n_derivative)
        return (t: number) => { return new Vec2D(xd.func(t), yd.func(t)) }
    }
    getHeightCurve() {
        return (t: number) => {
            const totalLength = this.getLength(undefined, this.range);
            const lengthAtT = this.getLength(undefined, [this.range[0], t]);
            const startHeight = this.startheight;
            const endHeight = this.endheight;
            return startHeight + (endHeight - startHeight) * (lengthAtT / totalLength);
        }
    }
}