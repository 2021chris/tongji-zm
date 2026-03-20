import React, { PureComponent } from "react";
import { connect } from "react-redux";
import NavBar from "../components/Navbar/navbar";

// 实现默认布局，所有页面加上导航和Footer
class DefaultLayout extends PureComponent {
  render() {
    const { displayHeader } = this.props;

    return (
      <div style={{ 
        display: "flex", 
        flexDirection: "column", 
        height: "100%" 
        }}>
        {displayHeader ? <NavBar/> : ""}
        <div
          style={{ position: "relative",flex: 1}}
          className="content"
        >
          {this.props.children}
        </div>
      </div>
    );
  }
}
export default connect(
    (state) => ({ displayHeader:state.layout.displayHeader }),
    {}
  )(DefaultLayout);
