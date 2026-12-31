import { Link } from "react-router";

import type { Feature } from "../components/featureDialog";
import LegalPage, { type LegalSection } from "../components/legalPage";
import { contactEmail, operatorName } from "../common/legal";

const email = <a href={`mailto:${contactEmail}`}>{contactEmail}</a>;

const sections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: (
      <>
        <p>Hitch Hiker is a web app that gives step by step public transport directions for Nigerian cities, starting with Abuja. It is run by {operatorName}, based in Nigeria, who decides how your personal data is used. “We” and “us” on this page mean Hitch Hiker and its operator.</p>
        <p>This policy covers the Hitch Hiker website, the installable app and the service behind them. For any privacy question, write to {email}.</p>
      </>
    ),
  },
  {
    id: "data-we-collect",
    title: "Data we collect",
    body: (
      <>
        <h3>Your account</h3>
        <p>Your name, your email address, whether that email is verified, and the date your account was created. If you sign up with a password, we store only a one-way hash of it, never the password itself.</p>
        <h3>Your trips</h3>
        <p>When you plan a trip, your start and destination are sent to our server to work out the route. When you choose to start a trip, we save it to your account: its start and end coordinates, its steps, distance, fare and time estimates, its dates, and whether you completed it. We also keep totals, such as your number of trips.</p>
        <h3>Your location</h3>
        <p>We read your device’s location only when you tap a control that uses it and your browser has your permission. It is used on your device to centre the map and find what is nearby. If you plan a trip from “My location”, those coordinates are sent to our server like any other starting point. We do not track your location in the background.</p>
        <h3>Your contributions</h3>
        <p>If you ask to become a contributor, submit a stop, route or place, or report a problem, we keep what you sent, when you sent it, the review outcome and the account it came from.</p>
        <h3>Technical data</h3>
        <p>Our servers and hosting providers process your IP address and basic request details to deliver the service, limit abuse and find faults. We also collect visit statistics, such as the pages viewed, the referring site, the approximate region, and the browser and device type.</p>
      </>
    ),
  },
  {
    id: "google-user-data",
    title: "Google user data",
    body: (
      <>
        <p>Signing in with Google is optional. If you use it, we ask Google only for your basic sign-in details, through the <code>openid</code>, <code>email</code> and <code>profile</code> permissions.</p>
        <ul>
          <li><strong>What we access and store:</strong> your Google account ID, your name, your email address, and Google’s confirmation that the email is verified.</li>
          <li><strong>What we don’t store:</strong> Google may include other basic profile details, such as your picture. We do not save them, and we do not keep Google access tokens.</li>
          <li><strong>What we never ask for:</strong> your Google password, or access to Gmail, Drive, Calendar, Contacts or your Google location history.</li>
          <li><strong>How we use it:</strong> to create your account, sign you in, connect Google to an existing Hitch Hiker account with the same email, show your name and email in the app, and send you account emails.</li>
          <li><strong>Who receives it:</strong> only the providers that host our service and deliver our emails, so that they can do that work for us, or an authority where the law requires it.</li>
        </ul>
        <p>We do not sell Google user data, use it for advertising or credit decisions, or use it to develop, improve or train AI or machine learning models. People may read it only to help you at your request, to manage accounts and keep the service secure, or to comply with the law.</p>
        <p>Hitch Hiker’s use of information received from Google APIs will adhere to the <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noreferrer">Google API Services User Data Policy</a>, including the Limited Use requirements.</p>
        <p>You can remove Hitch Hiker’s access at any time in your <a href="https://myaccount.google.com/connections" target="_blank" rel="noreferrer">Google Account connections</a>. That stops future Google sign-ins, but does not delete your Hitch Hiker account. To delete the data we hold, see <a href="#keeping-and-deleting">Keeping and deleting data</a>.</p>
      </>
    ),
  },
  {
    id: "how-we-use-data",
    title: "How we use data",
    body: (
      <>
        <p>We use personal data to:</p>
        <ul>
          <li>create and secure your account, and send verification, password reset and other account emails;</li>
          <li>plan your trips and show your trip history and totals;</li>
          <li>review contributions and correct our transport data;</li>
          <li>prevent abuse, fix faults and understand which pages are used; and</li>
          <li>meet our legal obligations.</li>
        </ul>
        <p>Under the Nigeria Data Protection Act 2023, we rely on our agreement with you to provide the service, on your consent for device location, on our legitimate interest in running a secure and accurate service, and on legal obligation where one applies.</p>
        <p>We do not sell personal data, show adverts or send marketing emails.</p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Who we share data with",
    body: (
      <>
        <p>We share data only as needed to run Hitch Hiker:</p>
        <ul>
          <li><strong>Hosting, database and email providers</strong> store and process data for us. Vercel provides hosting and visit statistics.</li>
          <li><strong>Google</strong> handles Google sign-in if you choose it, and supplies the fonts on our pages.</li>
          <li><strong>OpenStreetMap</strong> supplies map images. Its servers receive your IP address and the map area you view.</li>
          <li><strong>unpkg</strong> supplies the map software and receives your IP address when the map loads.</li>
          <li><strong>Our administrators</strong> can see accounts, saved trips and contributions in order to support users and moderate the service.</li>
          <li><strong>Authorities</strong> may receive data where the law requires it.</li>
        </ul>
        <p>Stops, routes and places that we approve become visible to other users. We do not show your name or email beside them.</p>
        <p>Some of these providers operate outside Nigeria, so your data may be processed in other countries. Where that happens, we rely on the transfer grounds allowed by Nigerian data protection law.</p>
      </>
    ),
  },
  {
    id: "on-your-device",
    title: "Data on your device",
    body: (
      <>
        <p>We use your browser’s storage, not advertising cookies, to keep:</p>
        <ul>
          <li>the token that keeps you signed in;</li>
          <li>your theme choice;</li>
          <li>your home, work, saved and recent places, which stay on your device; and</li>
          <li>copies of transport data and your trips, so that parts of the app work offline.</li>
        </ul>
        <p>Signing out removes your sign-in token and the offline copies of your trips. Your saved and recent places stay in that browser until you clear its site data, so clear it if you share the device.</p>
      </>
    ),
  },
  {
    id: "protection",
    title: "How we protect data",
    body: (
      <>
        <p>Data sent between your browser and our service is encrypted in transit with HTTPS. Passwords are hashed, sign-in tokens expire, repeated sign-in attempts are limited, and only administrators can open the administration tools.</p>
        <p>No online service is completely secure. If a breach is likely to put you at high risk, we will tell you and the regulator as the law requires.</p>
      </>
    ),
  },
  {
    id: "keeping-and-deleting",
    title: "Keeping and deleting data",
    body: (
      <>
        <p>We keep your account, trips and contributions while your account exists. Offline copies on your device expire after about seven days.</p>
        <p><strong>To delete your account and data,</strong> email {email} from the address on your account, with the subject “Delete my account”. We will delete your data within 30 days of confirming that the request is yours, including any data we received from Google.</p>
        <p>We may keep approved transport information, such as a bus stop’s name and position, once it is no longer linked to you. We may also keep data that the law requires us to keep, and only for as long as it requires. Copies in our providers’ backups may last a little longer before they are overwritten.</p>
      </>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights",
    body: (
      <>
        <p>You can ask us for a copy of your data, or ask us to correct it, delete it, restrict its use or transfer it. You can also object to how we use it, and withdraw consent at any time. To stop sharing location, change the permission in your browser settings.</p>
        <p>Email {email} and we will reply within 30 days. If you are unhappy with our answer, you can complain to the <a href="https://ndpc.gov.ng" target="_blank" rel="noreferrer">Nigeria Data Protection Commission</a>.</p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: <p>Hitch Hiker is not aimed at children. If you are under 18, use it only with the permission of a parent or guardian. If you believe a child has given us data without that permission, contact us and we will delete it.</p>,
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: <p>If we change this policy, we will update the date at the top. If we make an important change, including any change to how we use Google user data, we will tell you in the app or by email before it takes effect, and ask for your consent where it is needed. Our <Link to="/terms">Terms of Service</Link> cover the rules for using Hitch Hiker.</p>,
  },
];

const Privacy = ({ onOpenFeature }: { onOpenFeature: (feature: Feature) => void }) => (
  <LegalPage
    title="Privacy Policy"
    intro="What Hitch Hiker knows about you, why we need it, and how to have it deleted."
    padis={[
      { width: 64, tone: "white", eyes: "happy" },
      { width: 84, tone: "yellow", pose: "phone", eyes: "look", motion: "read" },
      { width: 64, tone: "cream", eyes: "lookLeft", gear: "suitcase" },
    ]}
    summary={[
      { padi: { width: 62, tone: "blue", eyes: "happy" }, title: "Google sign-in stays basic", text: "We keep your Google account ID, name and email. We never see your Google password or your Gmail." },
      { padi: { width: 72, tone: "green", pose: "map", eyes: "down" }, title: "Location only when you ask", text: "We read your location when you tap to use it. We never follow you in the background." },
      { padi: { width: 62, tone: "orange", gear: "suitcase" }, title: "Your data isn’t for sale", text: "We show no adverts. Email us and we’ll delete your account and data within 30 days." },
    ]}
    sections={sections}
    other={{ to: "/terms", label: "Read the Terms of Service" }}
    onOpenFeature={onOpenFeature}
  />
);

export default Privacy;
