import type { GraphManager } from "../graph/Manager";
import DerivativeFunction from "./DerivativeFunction";
import TransformedFunction from "./TransformedFunction";

class RootFunction extends TransformedFunction {
    constructor(manager: GraphManager, uuid: string) {
        super(new DerivativeFunction(null), new DerivativeFunction(null), [0, 0], manager, "root", 0, uuid)
        this.color = "green"
        this.rendersize = 15
    }
    getAngle(): (t: number) => number {
        return (t: number) => 0
    }
}
export default RootFunction