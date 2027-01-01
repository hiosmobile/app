// Visits and stays so far. Not on any page yet, and the numbers are made up.
import { Card } from "../../../design/HiMaterial";

export default function ProgressWidget({ className = "" }) {
  return (
    <Card className={`${className} h-100 border-0`} bodyClass="p-0 h-100 border-0 d-flex flex-column">
      <div style={{ padding: "16px", position: "relative", zIndex: 2, display: "flex", flexDirection: "column", height: "100%" }}>
        <span style={{ fontSize: "var(--text-title)", fontWeight: "300", color: "var(--onBackground)", letterSpacing: "-0.5px", textTransform: "lowercase", marginBottom: "16px", textAlign: "left" }}>
          rewards progress
        </span>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2px", flexGrow: 1 }}>
          <div className="joinLeft" style={{ backgroundColor: "color-mix(in srgb, var(--onSurface) 7%, transparent)", padding: "12px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <i className="material-symbols-sharp" style={{ color: "var(--onBackground)", alignSelf: "flex-end", fontWeight: "200" }}>local_cafe</i>
            <div className="text-start mt-3">
              <span style={{ fontSize: "var(--text-number)", fontWeight: "200", color: "var(--onBackground)", display: "block", lineHeight: "1" }}>
                4<span style={{ fontSize: "var(--text-title)", opacity: 0.5 }}>/10</span>
              </span>
              <span style={{ fontSize: "var(--text-small)", fontWeight: "600", textTransform: "lowercase", color: "var(--onBackground)", marginTop: "4px", display: "block" }}>hicafe™</span>
            </div>
          </div>
          <div className="joinRight" style={{ backgroundColor: "color-mix(in srgb, var(--onSurface) 7%, transparent)", padding: "12px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <i className="material-symbols-sharp" style={{ color: "var(--onBackground)", alignSelf: "flex-end", fontWeight: "200" }}>hotel</i>
            <div className="text-start mt-3">
              <span style={{ fontSize: "var(--text-number)", fontWeight: "200", color: "var(--onBackground)", display: "block", lineHeight: "1" }}>
                6<span style={{ fontSize: "var(--text-title)", opacity: 0.5 }}>/20</span>
              </span>
              <span style={{ fontSize: "var(--text-small)", fontWeight: "600", textTransform: "lowercase", color: "var(--onBackground)", marginTop: "4px", display: "block" }}>web&b stays</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
