
pipeline {
    agent any

    options {
        disableConcurrentBuilds()
        skipDefaultCheckout(true)
        timestamps()
    }

    environment {
        DOCKER_IMAGE = 'saiteja1817/user-profile-app'
        IMAGE_TAG = "${BUILD_NUMBER}"
    }

    triggers {
        pollSCM('H/5 * * * *')
    }

    stages {

        stage('Checkout Code') {
            steps {
                checkout scm
                echo 'Source code downloaded successfully'
            }
        }

        stage('Install Dependencies and Test') {
            steps {
                sh '''
                    tar -cf - \
                      package.json \
                      package-lock.json \
                      app.js \
                      models \
                      public \
                      tests \
                    | docker run --rm -i \
                        node:22-alpine \
                        sh -c '
                            mkdir -p /app &&
                            cd /app &&
                            tar -xf - &&
                            npm ci &&
                            npm test
                        '
                '''
            }
        }

        stage('Build and Push Docker Image') {
            steps {

                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-credentials',
                        usernameVariable: 'DOCKER_USER',
                        passwordVariable: 'DOCKER_TOKEN'
                    )
                ]) {

                    sh '''
                        set +x

                        echo "$DOCKER_TOKEN" | docker login \
                            -u "$DOCKER_USER" \
                            --password-stdin

                        trap 'docker logout' EXIT

                        docker buildx inspect multiarch-builder \
                            >/dev/null 2>&1 || \
                            docker buildx create \
                                --name multiarch-builder \
                                --driver docker-container

                        docker buildx build \
                            --builder multiarch-builder \
                            --platform linux/amd64,linux/arm64 \
                            -t "$DOCKER_IMAGE:build-$IMAGE_TAG" \
                            -t "$DOCKER_IMAGE:latest" \
                            --push .
                    '''
                }
            }
        }
    }

    post {

        success {
            echo 'CI pipeline completed successfully'
            echo "Image: ${DOCKER_IMAGE}:build-${IMAGE_TAG}"
        }

        failure {
            echo 'CI pipeline failed. Check console output.'
        }
    }
}
