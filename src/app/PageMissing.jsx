import { Card, MenuActionBtn } from "../design/HiMaterial";

// Shown when a page's code can't be fetched
const PageMissing = () => (
  <main className="container mt-4 mb-5">
    <Card title="couldn't load this page">
      <p>check your connection, then try again.</p>
      <MenuActionBtn
        icon="refresh"
        text="try again"
        className="full"
        onClick={() => window.location.reload()}
      />
    </Card>
  </main>
);

export default PageMissing;
