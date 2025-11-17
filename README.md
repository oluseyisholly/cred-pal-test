# Misau User Service Deployment Guide

This guide describes the two available deployment modes.

## Staging Deployment

To deploy the app in staging, run:

```
fly deploy --config src/infra/staging/fly.toml
```

## Production Deployment

To deploy the app in production, run:

```
fly deploy --config src/infra/production/fly.toml
```
