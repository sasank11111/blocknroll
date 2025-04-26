import React from 'react';
import { AppBar, Toolbar, Typography, Button, makeStyles } from '@material-ui/core';
import { Link as RouterLink } from 'react-router-dom';
import { useWeb3 } from '../contexts/Web3Context';

const useStyles = makeStyles((theme) => ({
  root: {
    flexGrow: 1,
  },
  title: {
    flexGrow: 1,
  },
  link: {
    color: 'white',
    textDecoration: 'none',
    marginLeft: theme.spacing(2),
  },
  address: {
    marginLeft: theme.spacing(2),
    padding: theme.spacing(1),
    backgroundColor: theme.palette.primary.dark,
    borderRadius: theme.shape.borderRadius,
  },
}));

function Navbar() {
  const classes = useStyles();
  const { account } = useWeb3();

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" className={classes.title}>
          BIVP
        </Typography>
        
        <Button color="inherit" component={RouterLink} to="/" className={classes.link}>
          Dashboard
        </Button>
        <Button color="inherit" component={RouterLink} to="/verify" className={classes.link}>
          Verify Identity
        </Button>
        <Button color="inherit" component={RouterLink} to="/profile" className={classes.link}>
          Profile
        </Button>

        {account && (
          <Typography variant="body2" className={classes.address}>
            {`${account.slice(0, 6)}...${account.slice(-4)}`}
          </Typography>
        )}
      </Toolbar>
    </AppBar>
  );
}

export default Navbar; 