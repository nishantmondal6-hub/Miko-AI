import "./MikoFace.css";

type MikoState = "idle" | "listening" | "thinking" | "speaking";

type MikoFaceProps = {
    state: MikoState;

};


export default function MikoFace({ state }: MikoFaceProps) {
    return (
        <div
        className={`miko-face ${state}}`}>
            <div className="miko-head">
                <div className="miko-screen">
                    <div className="miko-eyes">
                        <div className="miko-eye">
                            <div className="miko-pupil" />

                        </div>
                        <div className="miko-eye">
                            <div className="miko-pupil"/>
                        </div>

                    </div>

                    <div className="miko-mouth" />
                </div>
                <div className="miko-ear left" />
                <div className="miko-ear right" />
            </div>

            <div className="miko-neck" />
            <div className="miko-core">M</div>
        </div>

    ); 

}