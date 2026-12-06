1. Frontend and Backend to same port because only one domain

frontend => npm run build => creates dist folder with all the react frontend working => copy to backend => frontend now on backend port(same port) => run backend server

2. Docker

Docker brings together code , dependencies , nodeJs , OS

Dockerfile - instructions for Docker image 
Docker Image - template with application and its environment
Docker Container - running instance of Docker image

- For creating image(backend is image name)
docker build . -t backend 
 

- To run the image(runs the CMD line in dockerfile)
docker run backend 

- Assigning port 4000 of user's machine for image (3000 is port inside the container)
docker run -p 4000:3000 backend 


3. Deploying Docker images on AWS

AWS has ECR(elastic container registry) + ECS(elastic container service) that helps us for container deployment

ECR is for image storage

3.1 create ECR repo which is used for storing docker images

3.2 authenticate Docker with ECR
    for macOs use brew
    for windows use AWD CLI MSI

    authenticate Docker with ECR using AWS CLI

3.3 tag and push image
    tag image with ECR repo URL
    and then push image to ECR


3.4 making the architecture compatible
    ECS supports both ARM64 and AMD64 but machines like macOS have ARM64
    both the AWS machine and user's machine on which image is built should be same

    solution : Docker BuildX
    docker buildx build --platform linux/amd64 -t backend .


3.5 ECS 
    manages and runs containers

    task definition - blueprint of how a container should run
        has docker image , memory requirements , env variables , iam roles etc

    task - running instance of task definition
        when ECS launches a task , it pulls image from ECR and starts container

    service - management of tasks
        it actually runs the task

    IAM roles(associated with ECS tasks)
        1. Task Execution Role: operations required to start task like pulling  Docker images from ECR , sending logs to CloudWatch etc.

        2. Task Role: permissions to application running inside container like accessing S3 bucket , reading from DynamoDB



Extra components of AWS Networkings:
1. VPC (virtual private cloud): virtual network in AWS that provides control over subnets , IP addresses etc

2. Subnet: smaller network inside VPC
    public subnet has a route to internet gateway

3. Security Groups: virtual firewalls for AWS 
    they control incoming and outgoing traffic

4. Application Load Balancers




Docker Extras:

Docker compose is used to run multiple Docker containers together using one file and one command
docker-compose.yml is written for it

command:
docker compose up --build


docker compose down
- stops and removes all the containers



Docker networking: allows containers to communicate with each other

- to view all networks available
docker network ls

bridge - default
host - same network as host
none- doesn't connect to any network