import React, { useState } from 'react';
import {
  Container,
  Typography,
  Paper,
  Button,
  TextField,
  makeStyles,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
} from '@material-ui/core';
import { useWeb3 } from '../contexts/Web3Context';
import { ethers } from 'ethers';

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
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(2),
  },
  stepper: {
    marginBottom: theme.spacing(4),
  },
  buttonContainer: {
    marginTop: theme.spacing(3),
    display: 'flex',
    justifyContent: 'space-between',
  },
}));

const steps = ['Upload Documents', 'Review Information', 'Submit for Verification'];

function VerifyIdentity() {
  const classes = useStyles();
  const { account, contract, loading } = useWeb3();
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    fullName: '',
    dateOfBirth: '',
    documentType: '',
    documentNumber: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!contract || !account) return;

    setSubmitting(true);
    try {
      // Create a hash of the identity data
      const dataString = JSON.stringify(formData);
      const dataHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes(dataString));

      // Submit the hash to the blockchain
      const tx = await contract.createIdentity(dataHash);
      await tx.wait();

      // Move to final step
      setActiveStep(3);
    } catch (error) {
      console.error('Error submitting identity:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <div className={classes.form}>
            <TextField
              label="Full Name"
              name="fullName"
              value={formData.fullName}
              onChange={handleInputChange}
              fullWidth
              required
            />
            <TextField
              label="Date of Birth"
              name="dateOfBirth"
              type="date"
              value={formData.dateOfBirth}
              onChange={handleInputChange}
              fullWidth
              required
              InputLabelProps={{
                shrink: true,
              }}
            />
          </div>
        );
      case 1:
        return (
          <div className={classes.form}>
            <TextField
              label="Document Type"
              name="documentType"
              value={formData.documentType}
              onChange={handleInputChange}
              fullWidth
              required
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
              value={formData.documentNumber}
              onChange={handleInputChange}
              fullWidth
              required
            />
          </div>
        );
      case 2:
        return (
          <div>
            <Typography variant="h6">Review Your Information</Typography>
            <Paper className={classes.paper}>
              <Typography>Full Name: {formData.fullName}</Typography>
              <Typography>Date of Birth: {formData.dateOfBirth}</Typography>
              <Typography>Document Type: {formData.documentType}</Typography>
              <Typography>Document Number: {formData.documentNumber}</Typography>
            </Paper>
          </div>
        );
      default:
        return null;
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
        Verify Your Identity
      </Typography>

      <Stepper activeStep={activeStep} className={classes.stepper}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      <Paper className={classes.paper}>
        {activeStep === steps.length ? (
          <div>
            <Typography variant="h6">
              Identity verification submitted successfully!
            </Typography>
            <Typography>
              Your identity information has been securely stored on the blockchain.
              Please wait for verification from an authorized verifier.
            </Typography>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {renderStepContent(activeStep)}
            <div className={classes.buttonContainer}>
              <Button
                disabled={activeStep === 0}
                onClick={handleBack}
              >
                Back
              </Button>
              {activeStep === steps.length - 1 ? (
                <Button
                  variant="contained"
                  color="primary"
                  type="submit"
                  disabled={submitting}
                >
                  {submitting ? <CircularProgress size={24} /> : 'Submit'}
                </Button>
              ) : (
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleNext}
                >
                  Next
                </Button>
              )}
            </div>
          </form>
        )}
      </Paper>
    </Container>
  );
}

export default VerifyIdentity; 