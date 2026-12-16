import { Layout } from "../components/Layout";
import { BackLink } from "../components/Scene";

export default function NotFound() {
  return (
    <Layout mainClassName="wrap" mainStyle={{ textAlign: "center", padding: "60px 0" }}>
      <h1 style={{ font: '700 clamp(1.75rem,6vw,3.5rem) "Pixelify Sans Clear"', margin: 0 }}>404</h1>
      <p>You wandered off the map. There's nothing out here but hedges.</p>
      <p><BackLink /></p>
    </Layout>
  );
}
