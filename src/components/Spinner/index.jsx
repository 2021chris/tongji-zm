import React, { Component } from 'react'
// import { Spinner } from 'react-bootstrap';
import styles from './spinner.module.css';

export default class LoadingSpinner extends Component {
    render() {
        return (
          <div className={styles.loadclass}>
            <div className={styles.spinner}></div>
            {/* <Spinner animation="border" role="status">
              <span className="sr-only">Loading...</span>
            </Spinner> */}
        </div>
        )
    }
}
