import DerivativeFunction from "./DerivativeFunction";
import { DerivativeWrapper, MirrorFunction, RotateFunction, ScaleFunction, TranslateFunction, type ParametricFunction } from "./Function";


export class PairDerivativeFunction {
    x: DerivativeFunction
    y: DerivativeFunction
    constructor(x: DerivativeFunction, y: DerivativeFunction) {
        this.x = x
        this.y = y
    }
    getTransformedwithParam(rotate: number, offset: [number, number], scale: number, mirror: null | 'x' | 'y' = null) {
        return DerivativeWrapper(TranslateFunction,
            DerivativeWrapper(RotateFunction,
                DerivativeWrapper(MirrorFunction,
                    DerivativeWrapper(ScaleFunction, [this.x, this.y], scale, scale)
                    , mirror)
                , rotate)
            , ...offset);
    }
    getDerivativewithParam(rotate: number, scale: number, mirror: null | 'x' | 'y' = null, n: number = 1) {
        return DerivativeWrapper(RotateFunction,
            DerivativeWrapper(MirrorFunction,
                DerivativeWrapper(ScaleFunction, [new DerivativeFunction(this.x.getDerivativeFunc(n)), new DerivativeFunction(this.y.getDerivativeFunc(n))], scale, scale), mirror)
            , rotate)

    }
}