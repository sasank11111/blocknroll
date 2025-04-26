import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { QrReader } from 'react-qr-reader';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  makeStyles,
  Paper,
  Typography,
  Grid,
} from '@material-ui/core';

const useStyles = makeStyles((theme) => ({
  qrContainer: {
    padding: theme.spacing(2),
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: theme.spacing(2),
  },
  qrCode: {
    padding: theme.spacing(2),
    backgroundColor: '#fff',
  },
  scannerContainer: {
    width: '100%',
    maxWidth: '500px',
    margin: '0 auto',
  },
  resultContainer: {
    marginTop: theme.spacing(2),
    padding: theme.spacing(2),
  },
}));

function IdentityQR({ identityData, isVerified }) {
  const classes = useStyles();
  const [showScanner, setShowScanner] = useState(false);
  const [scanResult, setScanResult] = useState(null);

  // Create QR code data
  const qrData = JSON.stringify({
    type: 'BIVP_IDENTITY',
    address: identityData?.address,
    identityHash: identityData?.identityHash,
    isVerified: isVerified,
    timestamp: new Date().toISOString(),
  });

  const handleScan = (result) => {
    if (result) {
      try {
        const parsedData = JSON.parse(result?.text);
        if (parsedData.type === 'BIVP_IDENTITY') {
          setScanResult(parsedData);
        }
      } catch (error) {
        console.error('Invalid QR code format:', error);
      }
    }
  };

  const handleError = (error) => {
    console.error('QR Scanner error:', error);
  };

  return (
    <div className={classes.qrContainer}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper className={classes.qrCode}>
            <Typography variant="h6" gutterBottom>
              Your Identity QR Code
            </Typography>
            <QRCodeSVG
              value={qrData}
              size={256}
              level="H"
              includeMargin
            />
            <Typography variant="body2" color="textSecondary" style={{ marginTop: '1rem' }}>
              Share this QR code to verify your identity
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper className={classes.qrContainer}>
            <Typography variant="h6" gutterBottom>
              Scan Identity QR Code
            </Typography>
            <Button
              variant="contained"
              color="primary"
              onClick={() => setShowScanner(true)}
            >
              Open Scanner
            </Button>
          </Paper>
        </Grid>
      </Grid>

      {/* QR Scanner Dialog */}
      <Dialog
        open={showScanner}
        onClose={() => setShowScanner(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Scan Identity QR Code</DialogTitle>
        <DialogContent>
          <div className={classes.scannerContainer}>
            <QrReader
              constraints={{ facingMode: 'environment' }}
              onResult={handleScan}
              onError={handleError}
              style={{ width: '100%' }}
            />
          </div>
          {scanResult && (
            <Paper className={classes.resultContainer}>
              <Typography variant="h6">Scanned Identity:</Typography>
              <Typography>Address: {scanResult.address}</Typography>
              <Typography>
                Verification Status: {scanResult.isVerified ? 'Verified' : 'Not Verified'}
              </Typography>
              <Typography>
                Timestamp: {new Date(scanResult.timestamp).toLocaleString()}
              </Typography>
            </Paper>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowScanner(false)} color="primary">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

export default IdentityQR; 