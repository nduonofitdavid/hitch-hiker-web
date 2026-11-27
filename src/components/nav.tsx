import { NavLink } from "react-router";
import { assets } from "../assets/assets";

const Nav = () => {
  return (
    <nav>
      <NavLink to={"/"}>
        <img src={assets.logoMulti} alt="hitch hiker logo" />
        <p>Hitch Hiker</p>
      </NavLink>
      <div>
        <ul>
          <li><a href="#about">About</a></li>
          <li><a href="#contribute">Contribute</a></li>
        </ul>
      </div>
      <div>
        <button>Sign In</button>
        <button>Register</button>
      </div>
    </nav>
  );
};

export default Nav;
