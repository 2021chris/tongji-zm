import React, { Component } from 'react';
// import { Button } from 'react-bootstrap';
import { history } from '../../../history';
import { connect } from 'react-redux';
import LoadingSpinner from '../../../components/Spinner';

class Error404 extends Component {
  state = {
    go404: true, //直接显示404，不需要loading
  };
  


  render() {
    const { go404 } = this.state;

    return go404 ? (
      <div style={{textAlign: 'center', marginTop: '50px'}}>
        <h2>404 Error</h2>
        <button 
            onClick={() => history.replace('/')} 
            style={{
                padding: '10px 20px', 
                fontSize: '18px', 
                backgroundColor: '#007bff', 
                color: 'white', 
                border: 'none', 
                borderRadius: '5px',
                cursor: 'pointer',
                marginTop: '20px'
            }}
        >
          Return to homepage
        </button>
      </div>
    ) : (
      <LoadingSpinner />
    );
  }
}

export default connect(
  // 注意这里的用法，需要加上auth，在allReducers中定义的key
  (state) => ({
    
  }),
  {  }
)(Error404);
