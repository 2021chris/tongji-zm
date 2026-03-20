import React, { Component } from 'react';
import styles from './attribute.module.css';
import store from 'store';
import { ATTR_CONTENT_KEY } from '../../config';

export default class Attribute extends Component {
    constructor(props) {
        super(props);
        this.state = {
            content: ''
        };
        // Debounce save function
        this.saveTimeout = null;
    }

    componentDidMount() {
        // Load content from local storage
        const savedContent = store.get(ATTR_CONTENT_KEY);
        if (savedContent) {
            this.setState({ content: savedContent });
        }
    }

    handleChange = (e) => {
        const newContent = e.target.value;
        this.setState({ content: newContent });

        // Auto save with debounce (500ms)
        if (this.saveTimeout) {
            clearTimeout(this.saveTimeout);
        }
        this.saveTimeout = setTimeout(() => {
            store.set(ATTR_CONTENT_KEY, newContent);
        }, 500);
    };

    render() {
        return (
            <div className={styles.container}>
                <textarea 
                    className={styles.textArea}
                    value={this.state.content}
                    onChange={this.handleChange}
                    spellCheck={false}
                />
            </div>
        );
    }
}
