import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Grid,
  makeStyles,
  CircularProgress,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@material-ui/core';
import { useWeb3 } from '../contexts/Web3Context';
import { ethers } from 'ethers';
import IdentityQR from '../components/IdentityQR';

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
  section: {
    marginBottom: theme.spacing(3),
  },
  label: {
    fontWeight: 'bold',
    marginRight: theme.spacing(1),
  },
  buttonContainer: {
    marginTop: theme.spacing(2),
  },
  dialog: {
    padding: theme.spacing(2),
  },
}));

function Profile() {
  const classes = useStyles();
  const { account, contract, loading } = useWeb3();
  const [identityData, setIdentityData] = useState(null);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [updateFormData, setUpdateFormData] = useState({
    fullName: '',
    dateOfBirth: '',
    documentType: '',
    documentNumber: '',
  });
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchIdentityData = async () => {
      if (contract && account) {
        try {
          const identityHash = await contract.getIdentityHash(account);
          const isVerified = await contract.isIdentityVerified(account);
          setIdentityData({ 
            address: account,
            identityHash, 
            isVerified 
          });
        } catch (error) {
          console.error('Error fetching identity data:', error);
        }
      }
    };

    fetchIdentityData();
  }, [contract, account]);

  const handleUpdateDialogOpen = () => {
    setIsUpdateDialogOpen(true);
  };

  const handleUpdateDialogClose = () => {
    setIsUpdateDialogOpen(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUpdateFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUpdateIdentity = async (e) => {
    e.preventDefault();
    if (!contract || !account) return;

    setUpdating(true);
    try {
      // Create a hash of the updated identity data
      const dataString = JSON.stringify(updateFormData);
      const dataHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes(dataString));

      // Update the identity on the blockchain
      const tx = await contract.updateIdentity(dataHash);
      await tx.wait();

      // Refresh identity data
      const isVerified = await contract.isIdentityVerified(account);
      setIdentityData({ 
        address: account,
        identityHash: dataHash, 
        isVerified 
      });

      handleUpdateDialogClose();
    } catch (error) {
      console.error('Error updating identity:', error);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <Container className={classes.container}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container className={classes.container}>
      <Typography variant="h4" className={classes.title}>
        Identity Profile
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper className={classes.paper}>
            <div className={classes.section}>
              <Typography variant="h6">Wallet Information</Typography>
              <Typography>
                <span className={classes.label}>Address:</span>
                {account}
              </Typography>
            </div>

            {identityData ? (
              <>
                <div className={classes.section}>
                  <Typography variant="h6">Identity Information</Typography>
                  <Typography>
                    <span className={classes.label}>Status:</span>
                    {identityData.isVerified ? 'Verified' : 'Pending Verification'}
                  </Typography>
                  <Typography>
                    <span className={classes.label}>Identity Hash:</span>
                    {identityData.identityHash}
                  </Typography>
                </div>

                <div className={classes.buttonContainer}>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleUpdateDialogOpen}
                  >
                    Update Identity
                  </Button>
                </div>

                {/* QR Code Section */}
                <div className={classes.section}>
                  <Typography variant="h6" gutterBottom>
                    Identity QR Code
                  </Typography>
                  <IdentityQR
                    identityData={identityData}
                    isVerified={identityData.isVerified}
                  />
                </div>
              </>
            ) : (
              <Typography>No identity information found</Typography>
            )}
          </Paper>
        </Grid>
      </Grid>

      <Dialog
        open={isUpdateDialogOpen}
        onClose={handleUpdateDialogClose}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Update Identity Information</DialogTitle>
        <form onSubmit={handleUpdateIdentity}>
          <DialogContent className={classes.dialog}>
            <TextField
              label="Full Name"
              name="fullName"
              value={updateFormData.fullName}
              onChange={handleInputChange}
              fullWidth
              required
              margin="normal"
            />
            <TextField
              label="Date of Birth"
              name="dateOfBirth"
              type="date"
              value={updateFormData.dateOfBirth}
              onChange={handleInputChange}
              fullWidth
              required
              margin="normal"
              InputLabelProps={{
                shrink: true,
              }}
            />
            <TextField
              label="Document Type"
              name="documentType"
              value={updateFormData.documentType}
              onChange={handleInputChange}
              fullWidth
              required
              margin="normal"
              select
              SelectProps={{
                native: true,
              }}
            >
              <option value="">Select a document type</option>
              <option value="passport">Passport</option>
              <option value="driverLicense">Driver's License</option>
              <option value="nationalId">National ID</option>
            </TextField>
            <TextField
              label="Document Number"
              name="documentNumber"
              value={updateFormData.documentNumber}
              onChange={handleInputChange}
              fullWidth
              required
              margin="normal"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleUpdateDialogClose}>Cancel</Button>
            <Button
              type="submit"
              color="primary"
              variant="contained"
              disabled={updating}
            >
              {updating ? <CircularProgress size={24} /> : 'Update'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
}

export default Profile; 