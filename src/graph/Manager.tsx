import RootFunction from "../func/RootFunction";
import type TransformedFunction from "../func/TransformedFunction";
import { slicedUUID } from "../slicedUUID";
import { Tree } from "./Tree";

export class GraphManager {
    funcs: Record<string, TransformedFunction> = {}
    tree: Tree
    generateNewRoot(dontaddtofuncs = false): Tree {
        let rootF = new RootFunction(this, slicedUUID())
        if (!dontaddtofuncs) {
            this.funcs[rootF.uuid] = rootF
        }
        return new Tree(rootF, 0)
    }
    notifyChange: () => void
    // Placeholder for future graph management functionalities
    constructor() {
        this.funcs = {}
        this.tree = this.generateNewRoot(true)//main root /mainroot/root/somefuncs structure
        this.notifyChange = () => { }
    }
    getRange(uuid: string): [number, number] {
        return this.funcs[uuid]?.range;
    }
    addFunction(func: TransformedFunction, distance = 0, parentUUID: string | null = null) {
        this.funcs[func.uuid] = func;
        let Puuid = parentUUID
        if (Puuid === null) {
            let newtree = this.generateNewRoot()
            this.tree.addChild(newtree)
            Puuid = newtree.getUUID()
        }
        console.log(this)
        this.tree.serchUUIDLocation(Puuid)?.addChild(new Tree(func, distance))
        this.updateFunctionsList();
    }
    removeFunction(uuid: string) {
        delete this.funcs[uuid];
        let loc = this.tree.serchUUIDLocation(uuid)
        if (loc != null) {
            this.tree.removeChild(uuid)
            if (loc.parent != null && loc.parent.children.length == 0 && loc.parent.isroot) {

                this.tree.removeChild(loc.parent.getUUID())
                delete this.funcs[loc.parent.getUUID()]
            }
        }
        this.updateFunctionsList();
    }

    getFuncs(): TransformedFunction[] {
        return Object.values(this.funcs);
    }
    updateFunctionsList() {//listの中身を変えることでReactに変更を伝える
        this.notifyChange();
        this.funcs = { ...this.funcs };
    }
    hasFunc(uuid: string): boolean {
        return uuid in this.funcs;
    }
    getFunc(uuid: string): TransformedFunction | null {
        return this.funcs[uuid] || null;
    }
    changeParent(uuid: string, newparent: string) {
        let loc = this.tree.serchUUIDLocation(uuid)
        if (loc != null) {
            let tree = this.tree.removeChild(uuid)
            if (loc.parent != null && loc.parent.children.length == 0 && loc.parent.isroot) {

                this.tree.removeChild(loc.parent.getUUID())
                delete this.funcs[loc.parent.getUUID()]
            }
            if (tree != null) {
                let ploc = this.tree.serchUUIDLocation(newparent)
                if (ploc != null) {
                    ploc.addChild(tree)
                }
            }
        }
    }
}