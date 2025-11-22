import RootFunction from "../func/RootFunction";
import TransformedFunction from "../func/TransformedFunction"
export class Tree {
    children: Tree[]
    distance: number
    isroot: boolean
    func: TransformedFunction
    parent: Tree | null
    constructor(func: TransformedFunction, distance: number) {
        this.children = []
        this.distance = distance
        this.isroot = func instanceof RootFunction
        this.func = func
        this.parent = null
    }
    addChild(child: Tree) {
        this.children.push(child)
        child.parent = this
    }
    serchUUIDLocation(uuid: string): Tree | null {
        //再帰的
        if (this.getUUID() === uuid) return this;
        for (const child of this.children) {
            const result = child.serchUUIDLocation(uuid);
            if (result) return result;
        }
        return null;
    }
    getUUID() {
        return this.func.uuid;
    }
    removeChild(uuid: string): Tree | null {
        let loc = this.serchUUIDLocation(uuid)
        if (loc != null && loc.parent != null) {
            loc.parent.children = loc.parent.children.filter(tree => tree.getUUID() != uuid)
            return loc
        }
        return null
    }
}