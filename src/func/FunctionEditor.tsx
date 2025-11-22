
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { randomInt } from "mathjs";
import type { DrawAbleFunction } from "./DrawableFunction";
import { Circle } from "./editor/Circle";
import type { GraphManager } from "../graph/Manager";
import { Root } from "./editor/Root";

type FunctionBuilderProps = {
    manager: GraphManager,
    func: DrawAbleFunction
    indent?: number;
};

const FunctionBuilder: React.FC<FunctionBuilderProps> = ({ manager, indent = 0, func }) => {
    const [open, setOpen] = useState(true);
    const h = randomInt(0, 24) * 15;
    let children = <div>Unknown Function Type</div>;
    switch (func.type) {
        case "circle":
            children = <Circle manager={manager} uuid={func.uuid} />
            break
        case "root":
            children = <Root manager={manager} uuid={func.uuid} />
    }
    return (
        <div className="border shadow-sm mb-3" style={{ marginLeft: indent * 10 }}>
            <button
                onClick={() => setOpen(!open)}
                className="flex items-center w-full text-left px-4 py-3 text-lg font-medium hover:bg-gray-100 transition-colors"
                style={{ backgroundColor: `hsl(${h}, 33%, 59%)` }}
            >
                <span className="mr-2 text-xl">{open ? "▼" : "▶"}</span>
                {func.type + "  " + func.uuid}
            </button>

            <AnimatePresence initial={true}>
                {open && <motion.div
                    key="content"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden px-5"
                >
                    {children}
                </motion.div>}
            </AnimatePresence>
        </div>
    );
};

export default FunctionBuilder;
