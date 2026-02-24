# k8s Destination Integration Deployment Guide

This guide explains how to build, deploy, and test the k8s Destination POC application on a k8s cluster.

## Prerequisites

- Git installed
- Node.js and npm installed
- Docker installed and configured
- kubectl installed and configured to connect to your k8s cluster
- Access to a Docker registry (e.g., Docker Hub)

## Deployment YAML Explanation

Before deploying the application, it's important to understand key components of the `deployment.yaml` file:

### Service Instance and Binding

```yaml
apiVersion: services.cloud.sap.com/v1
kind: ServiceInstance
metadata:
  name: destination-service-instance
spec:
  serviceOfferingName: destination
  servicePlanName: lite
---
apiVersion: services.cloud.sap.com/v1
kind: ServiceBinding
metadata:
  name: destination-service-binding
spec:
  serviceInstanceName: destination-service-instance
  secretName: destination-service-binding-secret
```

This section creates a ServiceInstance of the SAP Destination service and a ServiceBinding to use it. The ServiceBinding creates a secret (`destination-service-binding-secret`) containing the necessary credentials.

### Volume Mounts

In the Deployment section, we mount the secret as a volume:

```yaml
spec:
  template:
    spec:
      containers:
      - name: k8s-destination-integration
        volumeMounts:
        - name: destination-service-binding-vol
          mountPath: "/bindings/destination-service"
          readOnly: true
      volumes:
      - name: destination-service-binding-vol
        secret:
          secretName: destination-service-binding-secret
```

This configuration mounts the secret created by the ServiceBinding as a volume in the pod. The application can then read the credentials from the mounted volume at `/bindings/destination-service`.

## Step-by-Step Deployment

1. Clone the repository

2. Install dependencies:
   ```bash
   npm install
   ```
   This command installs all the necessary Node.js packages defined in package.json.

3. Build the Docker image:
   ```bash
   docker build --platform linux/amd64 --no-cache -t avinashvaidya685/k8s-destination-integration:latest .
   ```
   This command builds a Docker image for the AMD64 architecture, which is compatible with most cloud environments.

4. Log in to your Docker registry or registry of your choice:
   ```bash
   docker login <registry> -u <username>
   ```
   example for docker registry - `docker login -u <username>`
   You'll be prompted to enter your password.

5. Tag the Docker image:
   ```bash
   docker tag avinashvaidya685/k8s-destination-integration:latest avinashvaidya685/k8s-destination-integration:latest
   ```
   This command tags the local image for pushing to the Docker registry.

6. Create a credential secret in your namspace with the name
   ```bash
   kubectl create secret docker-registry docker-hub-secret \
   --docker-server=docker.io \
   --docker-username=<username> \
   --docker-password=<your-docker-hub-password-or-token> \
   --docker-email=<email>
   ```

6. Push the Docker image to your registry:
   ```bash
   docker push avinashvaidya685/k8s-destination-integration:latest
   ```
   This uploads your image to the Docker registry, making it available for deployment.

7. Deploy the application to k8s:
   ```bash
   kubectl apply -f deployment.yaml
   ```
   This command creates or updates the Kubernetes resources defined in deployment.yaml.

8. Set up port forwarding to access the application:
   ```bash
   kubectl port-forward service/k8s-destination-integration 3000:80
   ```
   This command forwards local port 3000 to port 80 of the service in the cluster. Keep this running in a separate terminal window.

9. Test the application:
   In a new terminal window, run:
   ```bash
   curl http://localhost:3000/destinations
   ```
   This should return a list of destinations from your BTP subaccount.

10. View application logs:
    ```bash
    kubectl logs -l app=k8s-destination-integration
    ```
    This command shows the logs from the application pod, which can be useful for troubleshooting.


If all steps are successful, you have successfully integrated your kubernetes workload with API securely leveraging destination service.
