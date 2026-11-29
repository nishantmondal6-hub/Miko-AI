import "./MikoFace.css";
import { useState } from "react";
import type { MouseEvent } from "react";




type MikoState = "idle" | "listening" | "thinking" | "speaking";

type MikoFaceProps = {
    state: MikoState;

};


export default function MikoFace({ state }: MikoFaceProps) {
    const [eyeX, setEyeX] = useState(0);
    const [eyeY, setEyeY] = useState(0);

    const handleMouseMove = (
        event: MouseEvent<HTMLDivElement>

    ) => {
        const rect = event.currentTarget.getBoundingClientRect();

        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        setEyeX((x - 0.5) * 12);
        setEyeY((y - 0.5) * 10);

    };

    const resetEyes = () => {
        setEyeX(0);
        setEyeY(0);


    };


    return (
        <div
        className={`miko-face ${state}`}
        >
            <div className="miko-head"
            onMouseMove={handleMouseMove}
            onMouseLeave={resetEyes}
            >

                <div className="miko-screen">

                    <div className="miko-eyes">

                        <div
                        className="miko-eye-track"
                        style={{
                            transform: `translate(${eyeX}px, ${eyeY}px)`

                        }}
                        >

                        <div className="miko-eye">
                            <div className="miko-pupil"
                            style={{ transform: `translate(${eyeX * 0.5}px, ${eyeY * 0.5}px)`}}
                            />

                        </div>
                    

                        </div>

                        <div
                        className="miko-eye-track"
                        style={{
                            transform: `translate(${eyeX}px, ${eyeY}px)`
                        }}
                        >                   
                        <div className="miko-eye">
                            <div className="miko-pupil"
                            style={{ transform: `translate(${eyeX * 0.5}px, ${eyeY * 0.5}px)`}}
                            >
                                </div>
                                </div>                 
                        

                    </div>
                    </div>

                    
                            <div className="miko-mouth" />

                        </div>
                        
                    

                    
        
                <div className="miko-ear left" />
                <div className="miko-ear right" />
            </div>

            <div className="miko-neck" >
            <div className="miko-core">M</div>
            </div>
        </div>

    ); 

}