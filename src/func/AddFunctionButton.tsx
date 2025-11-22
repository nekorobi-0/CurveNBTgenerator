import * as React from "react";
import type { GraphManager } from "../graph/Manager";
import TransformedFunction from "./TransformedFunction";
import FunctionBuilder from "./FunctionBuilder";
import type { FunctionType } from "./FunctionBuilder";
import { slicedUUID } from "../slicedUUID";
export const AddFunctionButton: React.FC<{ manager: GraphManager }> = ({ manager }) => {
    const [isShowingMenu, setIsShowingMenu] = React.useState(false);

    const handleClickOutside = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            setIsShowingMenu(false);
        }
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsShowingMenu(!isShowingMenu)}
                className="w-full bg-blue-500 text-white px-4 py-2 hover:bg-blue-600 transition-colors"
            >
                Add Function
            </button>

            {isShowingMenu && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
                    onClick={handleClickOutside}
                >
                    <div className="w-[600px] p-6 shadow-xl bg-blue-100 text-black rounded-lg">
                        <h2 className="text-2xl mb-4">Select Function Type</h2>
                        <select className="w-full p-2 border border-gray-300 rounded-md bg-white shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50">
                            <option value="circle">Circle</option>
                            <option value="ellipse">Clothoid</option>
                            <option value="line">Line</option>
                        </select>
                        <div className="mt-4 flex justify-end gap-4">
                            <button
                                className="px-6 py-2 bg-green-500 text-white hover:bg-green-600 rounded"
                                onClick={() => {
                                    let uuid = slicedUUID();
                                    const select = document.querySelector('select') as HTMLSelectElement;
                                    const selectedValue = select?.value || 'circle';
                                    const validTypes = ['circle', 'clothoid', 'line'];
                                    if (validTypes.includes(selectedValue)) {
                                        let func = FunctionBuilder(selectedValue as FunctionType);
                                        manager.addFunction(new TransformedFunction(
                                            ...func, [0, 1], manager, selectedValue, 5, uuid, 1, 0, 0, 0)
                                        );
                                        setIsShowingMenu(false);
                                    }
                                }}
                            >
                                Add
                            </button>
                            <button
                                onClick={() => setIsShowingMenu(false)}
                                className="px-4 py-2 bg-gray-500 text-white hover:bg-gray-600 rounded"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )
            }
        </div >
    );
};