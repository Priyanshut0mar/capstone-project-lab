pipeline {
    agent any

    environment {
        IMAGE_NAME = 'expense-tracker'
        IMAGE_TAG = "${BUILD_NUMBER}"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Python Validation') {
            steps {
                sh '''
                    python3 --version
                    python3 -m compileall -q app.py
                    echo "Python validation successful"
                '''
            }
        }

        stage('Install Dependencies') {
            steps {
                sh '''
                    python3 -m venv jenkins-venv
                    jenkins-venv/bin/pip install --upgrade pip
                    jenkins-venv/bin/pip install -r requirements.txt
                '''
            }
        }

        stage('Build Docker Image') {
            steps {
                sh '''
                    docker build -t ${IMAGE_NAME}:${IMAGE_TAG} .
                    docker images ${IMAGE_NAME}
                '''
            }
        }

        stage('Deployment Preparation') {
            steps {
                sh '''
                    echo "Docker image built successfully"
                    echo "Image: ${IMAGE_NAME}:${IMAGE_TAG}"
                '''
            }
        }
    }

    post {
        success {
            echo 'ExpenseTrack CI pipeline completed successfully!'
        }
        failure {
            echo 'Pipeline failed. Check the Console Output.'
        }
        always {
            echo 'Jenkins pipeline execution finished.'
        }
    }
}
