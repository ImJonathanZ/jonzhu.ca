import { Layout } from "../components/Layout";

export default function NotFound() {
  return (
    <Layout mainClassName="wrap" mainStyle={{ textAlign: "center", padding: "60px 0" }}>
      <h1 style={{ font: '700 clamp(28px,6vw,56px) "Pixelify Sans Clear"', margin: 0 }}>404</h1>
      <p>You wandered off the map. There's nothing out here but hedges.</p>
      <p><a className="back" href="/">◄ BACK TO TOWN</a></p>
    </Layout>
  );
}
