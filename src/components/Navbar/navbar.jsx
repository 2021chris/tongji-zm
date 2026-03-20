import React, { Component } from "react";
import { history } from "../../history";
import styles from "./navbar.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faHome, 
  faCalculator, 
  faLocationArrow, 
  faStar, 
  faPenToSquare, 
  faClock, 
  faCog, 
} from "@fortawesome/free-solid-svg-icons";

export default class NavBar extends Component {
  constructor(props) {
    super(props);
    this.state = {
      pageIndex: 1, // 默认首页
    };
  }

  componentDidMount() {
    const { pathname } = history.location;
    if (pathname === "/" || pathname === "/index") {
      this.setState({ pageIndex: 1 });
    } else if (pathname === "/calculator") {
      this.setState({ pageIndex: 2 });
    } else if (pathname === "/multi-calc") {
      this.setState({ pageIndex: 3 });
    } else if (pathname === "/memo") {
      this.setState({ pageIndex: 5 });
    } else if (pathname === "/attribute") {
      this.setState({ pageIndex: 7 });
    } else if (pathname === "/lottery-info") {
      this.setState({ pageIndex: 6 });
    } else if (pathname === "/helper") {
      this.setState({ pageIndex: 99 });
    }
  }



  handleLinkClick = (index, path) => {
    return (e) => {
      e.preventDefault();
      
      if (path) {
          history.push(path);
      }
      this.setState({ pageIndex: index });
    };
  };


  render() {
    const { pageIndex } = this.state;

    // 定义菜单项
    const menuItems = [
        { id: 1, icon: faHome, path: "/", title: "首页" },
        { id: 2, icon: faCalculator, path: "/calculator", title: "统计器" }, // 映射到统计器
        { id: 3, icon: faLocationArrow, path: "/multi-calc", title: "复式计算" },
        // { id: 4, icon: faStar, path: null, title: "收藏" }, // Placeholder
        { id: 5, icon: faPenToSquare, path: "/memo", title: "备忘录" },
        { id: 6, icon: faClock, path: "/lottery-info", title: "开奖信息" },
        { id: 7, icon: faCog, path: "/attribute", title: "号码属性" },
        // { id: 8, icon: faWrench, path: null, title: "设置" },
        // { id: 9, icon: faQuestion, path: null, title: "帮助" },
    ];

    return (
      <div className={styles.navContainer}>
      <header className={styles.header}>
        <div className={styles.new_container}>
          <div className={styles.wrapper}>
            
            <div className={styles.nav_items_container}>
                {menuItems.map(item => (
                    <a 
                        key={item.id}
                        href={item.path || "#"}
                        className={`${styles.nav_item} ${pageIndex === item.id ? styles.nav_item_active : ""}`}
                        onClick={this.handleLinkClick(item.id, item.path)}
                        title={item.title}
                    >
                        <FontAwesomeIcon icon={item.icon} className={styles.nav_icon} />
                    </a>
                ))}

                {/* 特殊按钮：挑码助手 */}
                {/* <a 
                    href="/helper" 
                    className={styles.nav_item_special}
                    onClick={this.handleLinkClick(99, "/helper")}
                >
                    挑码<br/>助手
                </a> */}
            </div>

          </div>
        </div>
      </header>

      </div>
    );
  }
}
