import { Link } from "react-router";

import type { Feature } from "../components/featureDialog";
import LegalPage, { type LegalSection } from "../components/legalPage";
import { contactEmail, operatorName } from "../common/legal";

const email = <a href={`mailto:${contactEmail}`}>{contactEmail}</a>;

const sections: LegalSection[] = [
  {
    id: "agreement",
    title: "Your agreement with us",
    body: (
      <>
        <p>These terms are an agreement between you and {operatorName}, who runs Hitch Hiker from Nigeria. “We” and “us” mean Hitch Hiker and its operator. By creating an account or using the service, you accept these terms. If you do not accept them, please do not use Hitch Hiker.</p>
        <p>If you are under 18, you may use Hitch Hiker only with the permission of a parent or guardian, who accepts these terms for you.</p>
      </>
    ),
  },
  {
    id: "the-service",
    title: "What Hitch Hiker does",
    body: (
      <>
        <p>Hitch Hiker suggests public transport journeys, with where to walk, board, change and get off, and an estimated time and fare for each stage. It is free to use, though your mobile network may charge you for data.</p>
        <p>We provide information only. We do not run buses, taxis or trains, sell tickets, arrange rides or connect you with drivers. Your journey is between you and the transport operator.</p>
      </>
    ),
  },
  {
    id: "travel-safely",
    title: "Travelling with our directions",
    body: (
      <>
        <p>Routes, stops, fares and times are estimates based on data collected locally and shared by contributors. They can be incomplete, out of date or wrong. Roads close, fares change and vehicles do not always run.</p>
        <p>Use your own judgement. Confirm the fare and destination before you board, obey traffic laws and local instructions, and do not follow a direction that looks unsafe. Do not rely on Hitch Hiker in an emergency.</p>
      </>
    ),
  },
  {
    id: "your-account",
    title: "Your account",
    body: (
      <>
        <p>You can sign up with an email and password, or with Google. Give accurate details, keep your password private, and tell us promptly if you think someone else has used your account. You are responsible for what happens through your account unless it results from our failure to protect it.</p>
        <p>If you sign in with Google, Google’s own terms also apply to your Google account. Our <Link to="/privacy">Privacy Policy</Link> explains which details we receive and how we use them.</p>
      </>
    ),
  },
  {
    id: "fair-use",
    title: "Using it fairly",
    body: (
      <>
        <p>Please do not:</p>
        <ul>
          <li>break the law, or use Hitch Hiker to stalk, harass or harm anyone;</li>
          <li>submit information you know is false or misleading;</li>
          <li>use someone else’s account or pretend to be someone else;</li>
          <li>try to get around security or usage limits, or reach data that is not yours; or</li>
          <li>overload the service, or copy its data in bulk with automated tools, without our written permission.</li>
        </ul>
      </>
    ),
  },
  {
    id: "contributions",
    title: "Your contributions",
    body: (
      <>
        <p>Contributors can suggest stops, routes, places and corrections. Submit only information that you collected yourself or have the right to share, and leave out other people’s personal details. Do not copy from other maps or services that do not allow it.</p>
        <p>You keep any rights you have in what you submit. You give us a free, worldwide, non-exclusive and lasting permission to store, edit, publish and share it as part of Hitch Hiker and its transport data. This permission continues if you close your account, but we will no longer link the contribution to you.</p>
        <p>We review contributions, and may edit, decline or remove them. We do not pay for them.</p>
      </>
    ),
  },
  {
    id: "ownership",
    title: "Ownership and licences",
    body: (
      <>
        <p>The Hitch Hiker and Padi names, logos and mascot belong to us, and these terms do not give you the right to use them. The source code of this website is available under the <a href="https://www.apache.org/licenses/LICENSE-2.0" target="_blank" rel="noreferrer">Apache License 2.0</a>, which governs your use of that code.</p>
        <p>Map data is © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a> and available under the Open Database License. Other services we rely on have their own terms.</p>
      </>
    ),
  },
  {
    id: "changes-and-availability",
    title: "Changes to the service",
    body: <p>We are still growing, so features and coverage may change, pause or end. We try to keep Hitch Hiker available, but we cannot promise that it will always work or be free of errors.</p>,
  },
  {
    id: "ending",
    title: "Ending your use",
    body: (
      <>
        <p>You can stop using Hitch Hiker at any time. To close your account, email {email}, and we will delete your data as described in the <Link to="/privacy#keeping-and-deleting">Privacy Policy</Link>.</p>
        <p>We may limit or suspend an account that breaks these terms or puts the service or other people at risk. Where we reasonably can, we will tell you why. You can ask us to look again by email.</p>
      </>
    ),
  },
  {
    id: "liability",
    title: "Our responsibility to you",
    body: (
      <>
        <p>We provide Hitch Hiker free of charge and “as is”. As far as the law allows, we make no promise that it will be accurate, uninterrupted or suitable for a particular purpose.</p>
        <p>As far as the law allows, we are not responsible for the actions of transport operators or other third parties, or for indirect losses, missed appointments, extra fares or delays that result from relying on our directions.</p>
        <p>Nothing in these terms removes rights or responsibilities that the law does not allow us to limit, including your rights as a consumer.</p>
      </>
    ),
  },
  {
    id: "law",
    title: "Law and disputes",
    body: <p>The laws of the Federal Republic of Nigeria govern these terms. If something goes wrong, please email us first so that we can try to resolve it. If we cannot, the courts of Nigeria will have jurisdiction, unless the law where you live gives you the right to go elsewhere.</p>,
  },
  {
    id: "updates",
    title: "Updates to these terms",
    body: <p>If we change these terms, we will update the date at the top. We will tell you in the app or by email before an important change takes effect. If you keep using Hitch Hiker after that, you accept the new terms.</p>,
  },
];

const Terms = ({ onOpenFeature }: { onOpenFeature: (feature: Feature) => void }) => (
  <LegalPage
    title="Terms of Service"
    intro="The rules of the road for using Hitch Hiker, written to be read."
    padis={[
      { width: 64, tone: "cream", gear: "suitcase" },
      { width: 88, tone: "white", pose: "guide", gear: "hausa" },
      { width: 64, tone: "orange", eyes: "lookLeft" },
    ]}
    summary={[
      { padi: { width: 72, tone: "blue", pose: "map", eyes: "down" }, title: "Directions are a guide", text: "Fares, times and routes are estimates. Check before you board and trust your own judgement." },
      { padi: { width: 62, tone: "red", eyes: "happy" }, title: "Play fair", text: "Use your own account, share honest information and don’t misuse the service." },
      { padi: { width: 62, tone: "green", gear: "hausa" }, title: "Contributions help everyone", text: "You keep your rights. We can publish what you share so that other travellers can use it." },
    ]}
    sections={sections}
    other={{ to: "/privacy", label: "Read the Privacy Policy" }}
    onOpenFeature={onOpenFeature}
  />
);

export default Terms;
