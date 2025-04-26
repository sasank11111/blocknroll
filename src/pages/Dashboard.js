import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Grid,
  makeStyles,
  CircularProgress,
  Button,
} from '@material-ui/core';
import { useWeb3 } from '../contexts/Web3Context';

const useStyles = makeStyles((theme) => ({
  container: {
    marginTop: theme.spacing(4),
  },
  paper: {
    padding: theme.spacing(3),
    marginBottom: theme.spacing(3),
  },
  title: {
    marginBottom: theme.spacing(3),
  },
  status: {
    marginTop: theme.spacing(2),
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    padding: theme.spacing(4),
  },
}));

function Dashboard() {
  const classes = useStyles();
  const { account, contract, loading, error } = useWeb3();
  const [identityStatus, setIdentityStatus] = useState(null);

  useEffect(() => {
    const checkIdentityStatus = async () => {
      if (contract && account) {
        try {
          const isVerified = await contract.isIdentityVerified(account);
          const identityHash = await contract.getIdentityHash(account);
          setIdentityStatus({
            exists: true,
            isVerified,
            identityHash,
          });
        } catch (err) {
          setIdentityStatus({
            exists: false,
            isVerified: false,
            identityHash: null,
          });
        }
      }
    };

    checkIdentityStatus();
  }, [contract, account]);

  if (loading) {
    return (
      <div className={classes.loading}>
        <CircularProgress />
      </div>
    );
  }

  if (error) {
    return (
      <Container className={classes.container}>
        <Paper className={classes.paper}>
          <Typography color="error">{error}</Typography>
        </Paper>
      </Container>
    );
  }

  return (
    <Container className={classes.container}>
      <Typography variant="h4" className={classes.title}>
        Identity Dashboard
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper className={classes.paper}>
            <Typography variant="h6">Identity Status</Typography>
            {identityStatus ? (
              <>
                <Typography className={classes.status}>
                  Status: {identityStatus.exists ? 'Registered' : 'Not Registered'}
                </Typography>
                <Typography className={classes.status}>
                  Verification: {identityStatus.isVerified ? 'Verified' : 'Not Verified'}
                </Typography>
                {identityStatus.identityHash && (
                  <Typography className={classes.status}>
                    Identity Hash: {identityStatus.identityHash}
                  </Typography>
                )}
              </>
            ) : (
              <Typography className={classes.status}>
                Connect your wallet to view identity status
              </Typography>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper className={classes.paper}>
            <Typography variant="h6">Quick Actions</Typography>
            <Button
              variant="contained"
              color="primary"
              fullWidth
              style={{ marginTop: '16px' }}
              href="/verify"
            >
              Verify Identity
            </Button>
            <Button
              variant="outlined"
              color="primary"
              fullWidth
              style={{ marginTop: '8px' }}
              href="/profile"
            >
              View Profile
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}

export default Dashboard; 